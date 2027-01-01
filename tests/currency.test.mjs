import assert from 'node:assert/strict';
import test from 'node:test';
import {
  eligibleProducts,
  getGalleryPaths,
  getProductPage,
  toPieceCard,
} from '../src/utils/catalog.ts';
import { productsQuery } from '../src/sanity/lib/queries.ts';

const record = (id, fields = {}) => ({
  _id: id,
  slug: { current: id },
  title: { en: 'Piece ' + id, bg: 'Творба ' + id },
  images: [
    { asset: { _ref: 'image-example-600x800-jpg', url: 'https://cdn.sanity.io/image.jpg' } },
  ],
  ...fields,
});

test('one catalog price is EUR regardless of language; old EUR remains a fallback without conversion', () => {
  const cases = [
    [{ priceEur: 29.9, legacyPriceEur: 15 }, 29.9],
    [{ priceEur: 0, legacyPriceEur: 15 }, 0],
    [{ priceEur: null, legacyPriceEur: 15.75 }, 15.75],
    [{ legacyPriceEur: 0 }, 0],
    [{ legacyPriceEur: 25 }, 25],
    [{ priceEur: 12.34 }, 12.34],
    [{ legacyPriceEur: null }, null],
    [{}, null],
  ];
  for (const [index, [fields, expected]] of cases.entries()) {
    const [piece] = eligibleProducts([record(String(index), fields)]);
    assert.equal(piece.priceEur, expected);
    assert.ok(!('legacyPriceEur' in piece));
    assert.deepEqual(getGalleryPaths([piece]).paths, [
      { params: { slug: piece.slug.current }, locale: 'en' },
      { params: { slug: piece.slug.current }, locale: 'bg' },
    ]);
    assert.equal(getProductPage([piece], piece.slug.current).props.product.priceEur, expected);
    assert.ok(!('priceEur' in toPieceCard(piece)));
  }
});

test('invalid explicit EUR amounts are unavailable rather than replaced by a stale previous amount', () => {
  for (const priceEur of [-1, NaN, Infinity, '19.90', {}]) {
    const [piece] = eligibleProducts([record('bad', { priceEur, legacyPriceEur: 23 })]);
    assert.equal(piece.priceEur, null);
  }
  for (const legacyPriceEur of [-1, NaN, '19.90']) {
    assert.equal(eligibleProducts([record('bad-legacy', { legacyPriceEur })])[0].priceEur, null);
  }
});

test('GROQ reads the new EUR field and previous EUR amount only, never the BGN value or whole old object', () => {
  assert.match(productsQuery, /\bpriceEur\s*,/);
  assert.match(productsQuery, /"legacyPriceEur"\s*:\s*price\.en/);
  assert.doesNotMatch(productsQuery, /price\.bg\b|\bprice\s*[,{}]/);
});
