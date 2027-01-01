import assert from 'node:assert/strict';
import test from 'node:test';
import { getGalleryPath, getGallerySelection } from '../src/utils/catalog.ts';
import { GALLERY_PAGE_SIZE, getGalleryPage, getPaginationItems } from '../src/utils/pagination.ts';

const range = (count) => Array.from({ length: count }, (_, index) => index + 1);

test('empty and small galleries have one page and no phantom items', () => {
  for (const count of [0, 1, 11, 12]) {
    const items = range(count);
    assert.deepEqual(getGalleryPage(items, '2'), {
      page: 1,
      pageCount: 1,
      total: count,
      start: count ? 1 : 0,
      end: count,
      items,
    });
  }
});

test('each filtered item appears exactly once, in its original order, across pages', () => {
  for (const count of [13, 24, 25, 100]) {
    const items = range(count);
    const pageCount = Math.ceil(count / GALLERY_PAGE_SIZE);
    const pages = Array.from({ length: pageCount }, (_, index) =>
      getGalleryPage(items, String(index + 1))
    );
    assert.deepEqual(
      pages.flatMap((page) => page.items),
      items
    );
    for (const [index, page] of pages.entries()) {
      assert.equal(page.page, index + 1);
      assert.equal(page.pageCount, pageCount);
      assert.equal(page.total, count);
      assert.equal(page.start, index * GALLERY_PAGE_SIZE + 1);
      assert.equal(page.end, Math.min((index + 1) * GALLERY_PAGE_SIZE, count));
    }
  }
});

test('malformed, repeated and unsafe page queries fall back; stale large pages clamp', () => {
  const items = range(25);
  for (const invalid of [
    null,
    undefined,
    '',
    '0',
    '-1',
    '+2',
    '02',
    '1.5',
    '2e0',
    ' 2',
    '2x',
    ['2'],
    ['1', '2'],
    2,
    {},
    '9007199254740992',
  ]) {
    assert.equal(getGalleryPage(items, invalid).page, 1);
  }
  assert.equal(getGalleryPage(items, '2').page, 2);
  assert.deepEqual(getGalleryPage(items, '99').items, [25]);
  assert.deepEqual(getGalleryPage(items.slice(0, 14), '3').items, [13, 14]);
});

test('filter first, paginate second, independently of locale', () => {
  const jewelry = { _id: 'jewelry', title: { en: 'Jewelry', bg: 'Бижута' } };
  const studs = { _id: 'stud', title: { en: 'Stud', bg: 'Щифт' }, parent: jewelry };
  const furniture = { _id: 'furniture', title: { en: 'Furniture', bg: 'Мебели' } };
  const products = range(40).map((id) => ({
    _id: String(id),
    category: id % 2 === 0 ? studs : furniture,
  }));
  for (const locale of ['en', 'bg']) {
    const { filteredProducts } = getGallerySelection(products, locale, 'jewelry', 'stud');
    const page = getGalleryPage(filteredProducts, '2');
    assert.equal(page.total, 20);
    assert.equal(page.pageCount, 2);
    assert.deepEqual(
      page.items.map((item) => item._id),
      ['26', '28', '30', '32', '34', '36', '38', '40']
    );
  }
});

test('pagination URLs preserve filters; filter-only URLs reset to page one', () => {
  assert.equal(getGalleryPath(null, null, 2), '/gallery?page=2');
  assert.equal(
    getGalleryPath('jewelry', 'stud', 2),
    '/gallery?category=jewelry&subcategory=stud&page=2'
  );
  assert.equal(getGalleryPath('jewelry', 'stud', 1), '/gallery?category=jewelry&subcategory=stud');
  assert.equal(getGalleryPath('jewelry'), '/gallery?category=jewelry');
  assert.equal(getGalleryPath(), '/gallery');
  assert.equal(getGalleryPath('jewelry', null, NaN), '/gallery?category=jewelry');
  const url = new URL(getGalleryPath('бижута', 'a+b & c', 3), 'https://example.invalid');
  assert.equal(url.searchParams.get('category'), 'бижута');
  assert.equal(url.searchParams.get('subcategory'), 'a+b & c');
  assert.equal(url.searchParams.get('page'), '3');
});

test('large catalogs have bounded, ordered controls with current, first and last pages', () => {
  assert.deepEqual(getPaginationItems(2, 4), [1, 2, 3, 4]);
  assert.deepEqual(getPaginationItems(1, 20), [1, 2, 3, 4, 5, 'end', 20]);
  assert.deepEqual(getPaginationItems(10, 20), [1, 'start', 9, 10, 11, 'end', 20]);
  assert.deepEqual(getPaginationItems(20, 20), [1, 'start', 16, 17, 18, 19, 20]);
  for (let count = 1; count <= 100; count++) {
    for (let page = 1; page <= count; page++) {
      const controls = getPaginationItems(page, count);
      assert.ok(controls.length <= 7);
      const numbers = controls.filter((item) => typeof item === 'number');
      assert.equal(numbers[0], 1);
      assert.equal(numbers.at(-1), count);
      assert.ok(numbers.includes(page));
      assert.deepEqual(
        numbers,
        [...new Set(numbers)].sort((a, b) => a - b)
      );
    }
  }
});
