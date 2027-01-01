import assert from 'node:assert/strict';
import test from 'node:test';
import { getProductMetadata } from '../src/utils/seo.ts';
import { getImageAlt } from '../src/utils/imageAlt.ts';
import { eligibleProducts, toPieceCard } from '../src/utils/catalog.ts';
import { getHomepageProps } from '../src/utils/homepage.ts';
import { homepageSettingsQuery, productsQuery } from '../src/sanity/lib/queries.ts';

const piece = {
  _id: 'blue-stud',
  slug: { current: 'blue-stud' },
  title: { en: 'Blue leather studs', bg: 'Сини кожени обеци с винт' },
  description: { en: 'Blue leather.\n\nSteel posts.', bg: 'Синя кожа. Стоманени щифтове.' },
};

test('default SEO uses the locale product title and current brand, plus the same-language visible description', () => {
  assert.deepEqual(getProductMetadata(piece, 'en', 'Purla', 'Explore design.'), {
    title: 'Blue leather studs | Purla',
    description: 'Blue leather. Steel posts.',
    structuredDescription: piece.description.en,
  });
  assert.deepEqual(getProductMetadata(piece, 'bg', 'New Brand', 'Разгледайте дизайна.'), {
    title: 'Сини кожени обеци с винт | New Brand',
    description: piece.description.bg,
    structuredDescription: piece.description.bg,
  });
});

test('manual metadata overrides only the requested language and never changes structured visible facts', () => {
  const product = {
    ...piece,
    metaTitle: { en: '  Handcrafted blue earrings  ', bg: '   ' },
    metaDescription: { en: ' A short\nsearch summary. ', bg: null },
  };
  assert.deepEqual(getProductMetadata(product, 'en', 'Purla', 'Explore design.'), {
    title: 'Handcrafted blue earrings',
    description: 'A short search summary.',
    structuredDescription: piece.description.en,
  });
  assert.deepEqual(getProductMetadata(product, 'bg', 'Purla', 'Разгледайте дизайна.'), {
    title: 'Сини кожени обеци с винт | Purla',
    description: piece.description.bg,
    structuredDescription: piece.description.bg,
  });
});

test('missing locale content uses a localized general search fallback; structured data uses the actual visible description', () => {
  const product = {
    ...piece,
    description: { en: 'Leather.' },
    metaDescription: { en: 'English SEO summary.' },
  };
  const result = getProductMetadata(product, 'bg', 'Purla', 'Разгледайте авторския дизайн.');
  assert.equal(result.description, 'Сини кожени обеци с винт — Разгледайте авторския дизайн.');
  assert.equal(result.structuredDescription, 'Leather.');
  assert.equal(
    getProductMetadata({ ...piece, description: null }, 'en', 'Purla', 'Explore design.')
      .structuredDescription,
    undefined
  );
});

test('localized image alt prefers Bulgarian only on BG routes and preserves legacy images', () => {
  const photograph = { alt: ' Front view ', altBg: ' Изглед отпред ' };
  assert.equal(getImageAlt(photograph, 'en', 'Piece'), 'Front view');
  assert.equal(getImageAlt(photograph, 'bg', 'Творба'), 'Изглед отпред');
  assert.equal(getImageAlt({ alt: 'Legacy English' }, 'bg', 'Творба'), 'Legacy English');
  assert.equal(getImageAlt({ alt: '  ', altBg: '  ' }, 'bg', 'Творба'), 'Творба');
  assert.equal(getImageAlt({}, 'en'), '');
  assert.equal(getImageAlt({ altBg: 'Изглед отпред' }, 'en'), 'Изглед отпред');
});

test('product card and homepage projections preserve the optional alt translation without changing eligibility', () => {
  const image = {
    asset: { _ref: 'image-example-600x800-jpg', url: 'https://cdn.sanity.io/image.jpg' },
    alt: 'Front view',
    altBg: 'Изглед отпред',
  };
  const [product] = eligibleProducts([{ ...piece, images: [image] }]);
  assert.equal(toPieceCard(product).image.altBg, image.altBg);
  const props = getHomepageProps(
    [product],
    {
      heroProductId: piece._id,
      heroImage: image,
      story: { text: { bg: 'История.' }, image },
    },
    'bg'
  );
  assert.equal(props.heroImage.altBg, image.altBg);
  assert.equal(props.story.image.altBg, image.altBg);
  assert.match(productsQuery, /\baltBg\b/);
  assert.match(homepageSettingsQuery, /\baltBg\b/);
});
