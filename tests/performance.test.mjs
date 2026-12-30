import assert from 'node:assert/strict';
import test from 'node:test';
import {
  eligibleProducts,
  getGallerySelection,
  getProductPage,
  getProductPath,
  getProductTitle,
  toPieceCard,
} from '../src/utils/catalog.ts';
import { getHomepageProps } from '../src/utils/homepage.ts';
import { getGalleryImageSizes } from '../src/utils/imageSizes.ts';

const image = (id) => ({
  alt: id,
  asset: {
    _ref: `image-${id}-1200x960-jpg`,
    url: `https://cdn.sanity.io/images/example/production/${id}-1200x960.jpg`,
  },
  crop: { top: 0.1, bottom: 0.1, left: 0, right: 0 },
  hotspot: { x: 0.5, y: 0.5, width: 0.8, height: 0.8 },
});
const category = {
  _id: 'stud',
  title: { en: 'Stud earrings', bg: 'Обеци' },
  parent: { _id: 'jewelry', title: { en: 'Jewelry', bg: 'Бижута' }, hasParent: false },
};
const doc = (id, fields = {}) => ({
  _id: id,
  slug: { current: id },
  title: { en: id, bg: 'Модел ' + id },
  category,
  materials: ['Leather'],
  images: [image(id + 'first'), image(id + 'alternate'), image(id + 'third')],
  thumbnail: image(id + 'cover'),
  description: { en: 'Detail description', bg: 'Описание' },
  metaTitle: { en: 'SEO title' },
  metaDescription: { en: 'SEO text' },
  price: { en: 15 },
  availability: 'in_stock',
  tags: ['tag'],
  productNumber: 'SKU',
  size: '20 mm',
  ...fields,
});

test('cards carry only the fields used for listing, retain visual crop and select the correct cover', () => {
  const [piece, withoutThumbnail] = eligibleProducts([
    doc('one'),
    doc('two', { thumbnail: null, materials: null, category: null }),
  ]);
  const card = toPieceCard(piece);
  assert.deepEqual(Object.keys(card).sort(), [
    '_id',
    'category',
    'image',
    'materials',
    'slug',
    'title',
  ]);
  assert.deepEqual(card.image, piece.thumbnail);
  assert.deepEqual(card.category, piece.category);
  assert.deepEqual(card.materials, piece.materials);
  assert.equal(getProductPath(card), getProductPath(piece));
  assert.equal(getProductTitle(card, 'bg'), getProductTitle(piece, 'bg'));
  assert.deepEqual(toPieceCard(withoutThumbnail).image, withoutThumbnail.images[0]);
  assert.equal(toPieceCard(withoutThumbnail).materials, null);
  assert.equal(toPieceCard(withoutThumbnail).category, null);
  assert.ok(JSON.stringify(card).length < JSON.stringify(piece).length);
  assert.equal(piece.images.length, 3);
});

test('projected gallery records have identical filter and subcategory behavior', () => {
  const catalog = eligibleProducts([
    doc('one'),
    doc('two', { category: { _id: 'furniture', title: { en: 'Furniture', bg: 'Мебели' } } }),
    doc('three', { category: null }),
  ]);
  const cards = catalog.map((piece) => toPieceCard(piece));
  for (const locale of ['en', 'bg']) {
    for (const [categoryId, subcategoryId] of [
      [null, null],
      ['jewelry', null],
      ['jewelry', 'stud'],
      ['furniture', null],
      ['missing', 'stud'],
    ]) {
      const expected = getGallerySelection(catalog, locale, categoryId, subcategoryId);
      const actual = getGallerySelection(cards, locale, categoryId, subcategoryId);
      assert.deepEqual(actual, {
        ...expected,
        filteredProducts: expected.filteredProducts.map((piece) => toPieceCard(piece)),
      });
    }
  }
});

test('home selects the existing alternate hero photo while detail preserves every photo of the current piece', () => {
  const catalog = eligibleProducts([doc('one'), doc('two'), doc('three')]);
  const home = getHomepageProps(catalog, null, 'en');
  assert.deepEqual(Object.keys(home.heroProduct).sort(), ['_id', 'slug', 'title']);
  assert.deepEqual(home.heroImage, catalog[0].images[0]);
  assert.deepEqual(home.featured[0].image, catalog[0].images[1]);
  assert.deepEqual(home.featured[1].image, catalog[1].thumbnail);
  const detail = getProductPage(catalog, 'two').props;
  assert.deepEqual(detail.product, catalog[1]);
  assert.deepEqual(Object.keys(detail.previous).sort(), ['_id', 'slug', 'title']);
  assert.deepEqual(Object.keys(detail.next).sort(), ['_id', 'slug', 'title']);
  assert.deepEqual(detail.related, [toPieceCard(catalog[0]), toPieceCard(catalog[2])]);
});

test('gallery sizes distinguish the constrained single card, two-column pair and regular grid', () => {
  assert.match(getGalleryImageSizes(1), /576px$/);
  assert.match(getGalleryImageSizes(2), /calc\(50vw - 32px\)$/);
  assert.match(getGalleryImageSizes(3), /calc\(33\.34vw - 29px\)$/);
  assert.equal(getGalleryImageSizes(24), getGalleryImageSizes(3));
});
