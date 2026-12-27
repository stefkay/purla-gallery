import assert from 'node:assert/strict';
import test from 'node:test';
import { getLocale, getLocalizedText } from '../src/types/locale.ts';
import {
  eligibleProducts,
  getCategoryFilters,
  getGalleryPaths,
  getProductPage,
  getProductPath,
  getProductTitle,
  GALLERY_REVALIDATE_SECONDS,
} from '../src/utils/catalog.ts';

const image = {
  asset: {
    _ref: 'image-example-600x800-jpg',
    url: 'https://cdn.sanity.io/images/example/production/example-600x800.jpg',
  },
};
const category = { _id: 'jewelry', title: { en: 'Jewelry', bg: 'Бижута' } };
const document = (id, fields = {}) => ({
  _id: id,
  slug: { current: id },
  title: { en: id, bg: null },
  images: [image],
  category,
  ...fields,
});

test('one catalog excludes unusable and duplicate slugs, missing titles and broken images', () => {
  const valid = document('valid', {
    images: [null, { asset: null }, { asset: { _ref: 'broken' } }, image],
    thumbnail: { asset: { _ref: 'broken' } },
  });
  const result = eligibleProducts([
    valid,
    document('duplicate', { slug: { current: 'valid' } }),
    document('missing-slug', { slug: null }),
    document('blank-slug', { slug: { current: ' ' } }),
    document('invalid-path', { slug: { current: 'a/b' } }),
    document('blank-title', { title: { en: ' ', bg: null } }),
    document('missing-image', { images: null }),
    document('missing-asset', { images: [{ asset: { _ref: image.asset._ref, url: null } }] }),
    document('bg-only', { title: { bg: 'Обеци' }, category: null }),
  ]);
  assert.deepEqual(
    result.map((product) => product._id),
    ['valid', 'bg-only']
  );
  assert.deepEqual(result[0].images, [image]);
  assert.equal(result[0].thumbnail, null);
  assert.equal(getProductTitle(result[1], 'en'), 'Обеци');
  assert.equal(getProductPath(result[0]), '/gallery/valid');
});

test('build paths include both locales and new slugs use blocking generation', () => {
  const products = eligibleProducts([document('first')]);
  assert.deepEqual(getGalleryPaths(products), {
    paths: [
      { params: { slug: 'first' }, locale: 'en' },
      { params: { slug: 'first' }, locale: 'bg' },
    ],
    fallback: 'blocking',
  });
  const publishedLater = eligibleProducts([document('new'), document('first')]);
  const result = getProductPage(publishedLater, 'new');
  assert.equal(result.props.product._id, 'new');
  assert.equal(result.revalidate, GALLERY_REVALIDATE_SECONDS);
});

test('unknown, unpublished and republished items use the same recoverable revalidation interval', () => {
  const missing = { notFound: true, revalidate: GALLERY_REVALIDATE_SECONDS };
  const published = eligibleProducts([document('piece')]);
  assert.deepEqual(getProductPage(published, 'unknown'), missing);
  assert.deepEqual(getProductPage(published, undefined), missing);
  assert.deepEqual(getProductPage(published, ['piece']), missing);
  assert.equal(getProductPage(published, 'piece').props.product._id, 'piece');
  assert.deepEqual(getProductPage(eligibleProducts([]), 'piece'), missing);
  assert.equal(getProductPage(published, 'piece').props.product._id, 'piece');
});

test('navigation and related pieces only use eligible items and stable category IDs', () => {
  const products = eligibleProducts([
    document('first'),
    document('invalid', { images: [] }),
    document('second', { category: { ...category, slug: null } }),
    document('outside', { category: { _id: 'furniture', title: { bg: 'Мебели' } } }),
    document('uncategorized', { category: null }),
  ]);
  const { props } = getProductPage(products, 'second');
  assert.equal(props.previous._id, 'first');
  assert.equal(props.next._id, 'outside');
  assert.deepEqual(
    props.related.map((product) => product._id),
    ['first']
  );
  assert.deepEqual(getProductPage(products, 'uncategorized').props.related, []);
  assert.deepEqual(
    [...getCategoryFilters(products, 'bg')],
    [
      ['jewelry', 'Бижута'],
      ['furniture', 'Мебели'],
    ]
  );
  assert.deepEqual(
    [
      ...getCategoryFilters(
        products.filter((p) => p._id !== 'outside'),
        'en'
      ),
    ],
    [['jewelry', 'Jewelry']]
  );
});

test('locale helpers handle missing, whitespace-only and alternate language values', () => {
  assert.equal(getLocale(undefined), 'en');
  assert.equal(getLocale('bg'), 'bg');
  assert.equal(getLocalizedText({ en: null, bg: ' Обеци ' }, 'en'), 'Обеци');
  assert.equal(getLocalizedText({ en: 'Earrings', bg: ' ' }, 'bg'), 'Earrings');
  assert.equal(getLocalizedText(null, 'bg'), undefined);
  assert.equal(getLocalizedText({ en: 'Earrings', bg: 'Обеци' }, 'bg'), 'Обеци');
  assert.equal(
    getProductPath(eligibleProducts([document('обеци')])[0]),
    '/gallery/%D0%BE%D0%B1%D0%B5%D1%86%D0%B8'
  );
});
