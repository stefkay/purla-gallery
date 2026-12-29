import assert from 'node:assert/strict';
import test from 'node:test';
import { eligibleProducts } from '../src/utils/catalog.ts';
import { getHomepageProps } from '../src/utils/homepage.ts';

const image = (id) => ({
  alt: id,
  asset: {
    _ref: `image-${id}-1200x960-jpg`,
    url: `https://cdn.sanity.io/images/example/production/${id}-1200x960.jpg`,
  },
});
const product = (id) => ({
  _id: id,
  slug: { current: id },
  title: { en: id, bg: id },
  images: [image(id)],
});
const catalog = eligibleProducts(['one', 'two', 'three', 'four'].map(product));
const ids = (props) => props.featured.map((piece) => piece._id);

test('missing/unpublished settings retain automatic selection for every catalog size', () => {
  for (const locale of ['en', 'bg']) {
    for (let count = 0; count <= 4; count++) {
      const products = catalog.slice(0, count);
      const props = getHomepageProps(products, null, locale);
      assert.equal(props.heroProduct?._id, count ? 'one' : undefined);
      assert.equal(props.hasProducts, count > 0);
      assert.equal(props.heroImage?.asset._ref, count ? image('one').asset._ref : undefined);
      assert.deepEqual(
        ids(props),
        count < 2 ? [] : count === 4 ? ['two', 'three', 'four'] : products.map((p) => p._id)
      );
      assert.equal(props.headline, null);
      assert.equal(props.description, null);
      assert.equal(props.story, null);
      assert.deepEqual(getHomepageProps(products, {}, locale), props);
    }
  }
});

test('chosen piece and valid custom image replace the automatic hero', () => {
  const props = getHomepageProps(
    catalog,
    { heroProductId: 'two', heroImage: image('custom') },
    'en'
  );
  assert.equal(props.heroProduct._id, 'two');
  assert.equal(props.heroImage.asset._ref, image('custom').asset._ref);
  assert.deepEqual(ids(props), ['one', 'three', 'four']);
  const defaultPhoto = getHomepageProps(
    catalog,
    { heroProductId: 'two', heroImage: { asset: null } },
    'en'
  );
  assert.equal(defaultPhoto.heroImage.asset._ref, image('two').asset._ref);
});

test('standalone editorial image has no product link, even when the catalog is empty', () => {
  for (const products of [[], catalog.slice(0, 1), catalog]) {
    const props = getHomepageProps(products, { heroImage: image('editorial') }, 'en');
    assert.equal(props.heroProduct, null);
    assert.equal(props.heroImage.asset._ref, image('editorial').asset._ref);
    assert.deepEqual(
      ids(props),
      products.slice(0, 3).map((p) => p._id)
    );
  }
});

test('unpublished, broken and duplicate references never link to unavailable pieces', () => {
  const settings = {
    heroProductId: 'two',
    heroImage: image('editorial'),
    featuredProductIds: ['two', 'drafts.draft', 'one', 'two', null, 'four', 'three'],
  };
  const full = getHomepageProps(catalog, settings, 'en');
  assert.deepEqual(ids(full), ['two', 'one', 'four']);
  assert.equal(full.heroProduct._id, 'two');
  const unpublished = getHomepageProps(
    catalog.filter((p) => p._id !== 'two'),
    settings,
    'en'
  );
  assert.equal(unpublished.heroProduct._id, 'one');
  assert.equal(unpublished.heroImage.asset._ref, image('one').asset._ref);
  assert.deepEqual(ids(unpublished), ['one', 'four', 'three']);
  assert.deepEqual(getHomepageProps(catalog, settings, 'en'), full);
  const noneValid = getHomepageProps(catalog, { featuredProductIds: ['missing'] }, 'en');
  assert.deepEqual(ids(noneValid), ['two', 'three', 'four']);
  const oneValid = getHomepageProps(catalog, { featuredProductIds: ['four'] }, 'en');
  assert.deepEqual(ids(oneValid), ['four']);
});

test('localized overrides are trimmed and absent values use same-language default copy', () => {
  const settings = {
    heroTitle: { en: ' Custom headline ', bg: ' ' },
    heroDescription: { bg: ' Потребителски текст ' },
  };
  const en = getHomepageProps(catalog, settings, 'en');
  const bg = getHomepageProps(catalog, settings, 'bg');
  assert.equal(en.headline, 'Custom headline');
  assert.equal(en.description, null);
  assert.equal(bg.headline, null);
  assert.equal(bg.description, 'Потребителски текст');
});

test('story is hidden without nonblank body text in the active locale', () => {
  const cases = [
    null,
    {},
    { story: null },
    { story: {} },
    { story: { title: { en: 'Title', bg: 'Заглавие' }, image: image('studio') } },
    { story: { text: { en: '   ', bg: '\n\t' }, image: image('studio') } },
  ];
  for (const settings of cases) {
    for (const locale of ['en', 'bg']) {
      assert.equal(getHomepageProps(catalog, settings, locale).story, null);
    }
  }
  const settings = { story: { text: { en: 'English only' } } };
  assert.equal(getHomepageProps(catalog, settings, 'bg').story, null);
  assert.deepEqual(getHomepageProps(catalog, settings, 'en').story, {
    title: null,
    paragraphs: ['English only'],
    image: null,
  });
});

test('story keeps localized copy and its optional photograph independently of products', () => {
  const settings = {
    story: {
      title: { en: ' A story ', bg: ' ' },
      text: { en: ' First line\r\nSecond line\r\n\r\n Next paragraph ', bg: ' Български текст ' },
      image: image('studio'),
    },
  };
  assert.deepEqual(getHomepageProps([], settings, 'en').story, {
    title: 'A story',
    paragraphs: ['First line\nSecond line', 'Next paragraph'],
    image: image('studio'),
  });
  assert.deepEqual(getHomepageProps(catalog, settings, 'bg').story, {
    title: null,
    paragraphs: ['Български текст'],
    image: image('studio'),
  });
  assert.equal(getHomepageProps(catalog, null, 'en').story, null);
});

test('invalid story image falls back to text and text is not interpreted as markup', () => {
  const text = '<script>alert(1)</script>';
  const settings = { story: { text: { en: text }, image: { asset: null } } };
  assert.deepEqual(getHomepageProps(catalog, settings, 'en').story, {
    title: null,
    paragraphs: [text],
    image: null,
  });
});
