import assert from 'node:assert/strict';
import test from 'node:test';
import { getGalleryPage } from '../src/utils/pagination.ts';
import { getLocale, getLocalizedText } from '../src/types/locale.ts';
import {
  eligibleProducts,
  getCategoryFilters,
  getGallerySelection,
  getGalleryDiscovery,
  getGalleryPath,
  getGalleryPaths,
  getProductPage,
  getProductCategoryPath,
  getProductFacts,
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
    document('outside', { category: { _id: 'furniture', title: { bg: 'Мебели' }, sortOrder: 20 } }),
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

test('category filters follow editor order in either language, not newest product order', () => {
  const furniture = { _id: 'furniture', title: { en: 'Furniture', bg: 'Мебели' }, sortOrder: 20 };
  const accessories = {
    _id: 'accessories',
    title: { en: 'Accessories', bg: 'Аксесоари' },
    sortOrder: 30,
  };
  const products = eligibleProducts([
    document('new-accessory', { category: accessories }),
    document('new-furniture', { category: furniture }),
    document('earrings'),
    document('old-accessory', { category: accessories }),
  ]);

  assert.deepEqual(
    [...getCategoryFilters(products, 'en')],
    [
      ['jewelry', 'Jewelry'],
      ['furniture', 'Furniture'],
      ['accessories', 'Accessories'],
    ]
  );
  assert.deepEqual(
    [...getCategoryFilters(products, 'bg')],
    [
      ['jewelry', 'Бижута'],
      ['furniture', 'Мебели'],
      ['accessories', 'Аксесоари'],
    ]
  );
  // Product order remains the catalog order.
  assert.deepEqual(getGallerySelection(products, 'en', null).filteredProducts, products);
  const selected = getGallerySelection(products, 'bg', 'accessories');
  assert.equal(selected.activeCategory, 'accessories');
  assert.deepEqual(
    selected.filteredProducts.map((p) => p._id),
    ['new-accessory', 'old-accessory']
  );
});

test('first eligible publication adds a filter; last unpublication removes it and clears stale selection', () => {
  const furniture = { _id: 'furniture', title: { bg: 'Мебели' }, sortOrder: 20 };
  const initial = eligibleProducts([
    document('earrings'),
    // A published piece with incomplete artwork does not make its category visible.
    document('incomplete-furniture', { category: furniture, images: [] }),
    // An unresolved category reference (e.g. draft-only category) has no filter.
    document('uncategorized', { category: null }),
  ]);
  assert.deepEqual([...getCategoryFilters(initial, 'bg')], [['jewelry', 'Бижута']]);
  const published = eligibleProducts([...initial, document('chair', { category: furniture })]);
  assert.deepEqual(
    [...getCategoryFilters(published, 'en')],
    [
      ['jewelry', 'Jewelry'],
      ['furniture', 'Мебели'],
    ]
  );
  assert.equal(getGallerySelection(published, 'bg', 'furniture').filteredProducts[0]._id, 'chair');

  const afterUnpublish = published.filter((p) => p._id !== 'chair');
  const stale = getGallerySelection(afterUnpublish, 'bg', 'furniture');
  assert.equal(stale.activeCategory, null);
  assert.deepEqual([...stale.categories.keys()], ['jewelry']);
  assert.deepEqual(stale.filteredProducts, afterUnpublish);
  const empty = getGallerySelection([], 'en', 'furniture');
  assert.equal(empty.categories.size, 0);
  assert.equal(empty.activeCategory, null);
  assert.deepEqual(empty.filteredProducts, []);
});

test('legacy and invalid order values default to zero, with stable ID tie-break and missing titles excluded', () => {
  const products = eligibleProducts([
    document('third', { category: { _id: 'z', title: { en: 'Z' }, sortOrder: -1 } }),
    document('second', { category: { _id: 'b', title: { bg: 'Б' }, sortOrder: 1.5 } }),
    document('first', { category: { _id: 'a', title: { en: 'A' }, sortOrder: null } }),
    document('invalid', {
      category: { _id: 'hidden', title: { bg: ' ', en: null }, sortOrder: 0 },
    }),
    document('ordered', { category: { _id: 'ordered', title: { en: 'Ordered' }, sortOrder: 10 } }),
  ]);
  const expected = ['a', 'b', 'z', 'ordered'];
  assert.deepEqual([...getCategoryFilters(products, 'en').keys()], expected);
  assert.deepEqual([...getCategoryFilters([...products].reverse(), 'bg').keys()], expected);
  // Missing category title never hides an otherwise eligible piece.
  assert.equal(getGallerySelection(products, 'en', null).filteredProducts.length, 5);
});

const jewelryRoot = { ...category, sortOrder: 10, hasParent: false };
const stud = {
  _id: 'stud',
  title: { en: 'Stud Earrings', bg: 'Обеци на щифт' },
  sortOrder: 10,
  parent: jewelryRoot,
};
const drop = {
  _id: 'drop',
  title: { en: 'Drop Earrings', bg: 'Висящи обеци' },
  sortOrder: 20,
  parent: jewelryRoot,
};
const furnitureRoot = { _id: 'furniture', title: { en: 'Furniture', bg: 'Мебели' }, sortOrder: 20 };

test('child-only categories expose their parent; selecting a parent includes all its children and direct pieces', () => {
  const products = eligibleProducts([
    document('drop-piece', { category: drop }),
    document('chair', { category: furnitureRoot }),
    document('stud-piece', { category: stud }),
  ]);
  assert.deepEqual(
    [...getCategoryFilters(products, 'en')],
    [
      ['jewelry', 'Jewelry'],
      ['furniture', 'Furniture'],
    ]
  );
  assert.deepEqual(
    [...getCategoryFilters(products, 'bg')],
    [
      ['jewelry', 'Бижута'],
      ['furniture', 'Мебели'],
    ]
  );
  assert.equal(getGallerySelection(products, 'en', null, 'stud').subcategories.size, 0);
  assert.equal(getGallerySelection(products, 'en', null, 'stud').activeSubcategory, null);
  const all = getGallerySelection(
    [...products, document('direct', { category: jewelryRoot })],
    'en',
    'jewelry'
  );
  assert.deepEqual(
    [...all.subcategories],
    [
      ['stud', 'Stud Earrings'],
      ['drop', 'Drop Earrings'],
    ]
  );
  assert.deepEqual(
    all.filteredProducts.map((p) => p._id),
    ['drop-piece', 'stud-piece', 'direct']
  );
  const selected = getGallerySelection(products, 'bg', 'jewelry', 'stud');
  assert.equal(selected.activeSubcategory, 'stud');
  assert.deepEqual(
    [...selected.subcategories],
    [
      ['stud', 'Обеци на щифт'],
      ['drop', 'Висящи обеци'],
    ]
  );
  assert.deepEqual(
    selected.filteredProducts.map((p) => p._id),
    ['stud-piece']
  );
  const switched = getGallerySelection(products, 'en', 'furniture', 'stud');
  assert.equal(switched.subcategories.size, 0);
  assert.equal(switched.activeSubcategory, null);
  assert.deepEqual(
    switched.filteredProducts.map((p) => p._id),
    ['chair']
  );
});

test('empty subcategories and parent categories disappear, stale selections fall back safely', () => {
  const products = eligibleProducts([
    document('stud-piece', { category: stud }),
    document('drop-piece', { category: drop }),
    document('broken', { category: drop, images: [] }),
    document('chair', { category: furnitureRoot }),
  ]);
  const afterDrop = products.filter((p) => p._id !== 'drop-piece');
  const staleChild = getGallerySelection(afterDrop, 'en', 'jewelry', 'drop');
  assert.deepEqual([...staleChild.subcategories.keys()], ['stud']);
  assert.equal(staleChild.activeSubcategory, null);
  assert.deepEqual(
    staleChild.filteredProducts.map((p) => p._id),
    ['stud-piece']
  );
  const afterAll = afterDrop.filter((p) => p._id !== 'stud-piece');
  const staleRoot = getGallerySelection(afterAll, 'en', 'jewelry', 'stud');
  assert.deepEqual([...staleRoot.categories.keys()], ['furniture']);
  assert.equal(staleRoot.activeCategory, null);
  assert.equal(staleRoot.activeSubcategory, null);
  assert.deepEqual(staleRoot.filteredProducts, afterAll);
});

test('malformed, unresolved and overly deep parent links fall back to the direct category', () => {
  const products = eligibleProducts([
    document('cycle', { category: { ...stud, parent: { ...stud, hasParent: true } } }),
    document('deep', { category: { ...drop, parent: { ...jewelryRoot, hasParent: true } } }),
    document('unresolved', { category: { ...furnitureRoot, parent: null } }),
    document('untitled-parent', {
      category: {
        _id: 'other',
        title: { en: 'Other' },
        parent: { _id: 'untitled', hasParent: false },
      },
    }),
  ]);
  assert.deepEqual(
    [...getCategoryFilters(products, 'en').keys()],
    ['other', 'stud', 'drop', 'furniture']
  );
  assert.deepEqual(getGallerySelection(products, 'en', null).filteredProducts, products);
  assert.equal(getGallerySelection(products, 'en', 'stud').subcategories.size, 0);
});

test('related pieces remain in the exact assigned category, not all children of the same parent', () => {
  const products = eligibleProducts([
    document('stud-one', { category: stud }),
    document('drop-one', { category: drop }),
    document('stud-two', { category: stud }),
    document('jewelry-direct'),
  ]);
  assert.deepEqual(
    getProductPage(products, 'stud-one').props.related.map((p) => p._id),
    ['stud-two']
  );
});

test('homepage discovery uses ordered populated roots, or children when only one root exists', () => {
  const jewelry = eligibleProducts([
    document('drop-piece', { category: drop }),
    document('stud-piece', { category: stud }),
    document('uncategorized', { category: null }),
  ]);
  assert.deepEqual(getGalleryDiscovery(jewelry, 'en'), [
    { title: 'Stud Earrings', href: '/gallery?category=jewelry&subcategory=stud' },
    { title: 'Drop Earrings', href: '/gallery?category=jewelry&subcategory=drop' },
  ]);
  assert.deepEqual(
    getGalleryDiscovery(jewelry, 'bg').map((item) => item.title),
    ['Обеци на щифт', 'Висящи обеци']
  );
  assert.deepEqual(
    getGalleryDiscovery(
      [...jewelry, ...eligibleProducts([document('chair', { category: furnitureRoot })])],
      'en'
    ),
    [
      { title: 'Jewelry', href: '/gallery?category=jewelry' },
      { title: 'Furniture', href: '/gallery?category=furniture' },
    ]
  );
  assert.deepEqual(
    getGalleryDiscovery(
      jewelry.filter((p) => p._id !== 'drop-piece'),
      'en'
    ),
    []
  );
  assert.deepEqual(getGalleryDiscovery([], 'en'), []);
  assert.deepEqual(
    getGalleryDiscovery(
      eligibleProducts([document('incomplete', { category: furnitureRoot, images: [] })]),
      'en'
    ),
    []
  );
});

test('shareable gallery URLs preserve stable IDs and reject ambiguous or stale selections', () => {
  for (const [category, subcategory] of [
    ['id.with.dots', 'a+b & c'],
    ['бижута', 'обеци'],
  ]) {
    const url = new URL(getGalleryPath(category, subcategory), 'https://example.invalid');
    assert.equal(url.pathname, '/gallery');
    assert.equal(url.searchParams.get('category'), category);
    assert.equal(url.searchParams.get('subcategory'), subcategory);
  }
  assert.equal(getGalleryPath(null, 'stud'), '/gallery');
  assert.equal(getGalleryPath('jewelry'), '/gallery?category=jewelry');
  const products = eligibleProducts([
    document('stud-piece', { category: stud }),
    document('drop-piece', { category: drop }),
    document('chair', { category: furnitureRoot }),
  ]);
  for (const invalid of [['jewelry'], ['jewelry', 'furniture'], 'removed', {}, '']) {
    const selection = getGallerySelection(products, 'en', invalid, 'stud');
    assert.equal(selection.activeCategory, null);
    assert.equal(selection.activeSubcategory, null);
    assert.deepEqual(selection.filteredProducts, products);
  }
  const invalidChild = getGallerySelection(products, 'en', 'jewelry', ['stud', 'drop']);
  assert.equal(invalidChild.activeSubcategory, null);
  assert.deepEqual(
    invalidChild.filteredProducts.map((p) => p._id),
    ['stud-piece', 'drop-piece']
  );
  const url = new URL(getGalleryDiscovery(products, 'en')[0].href, 'https://example.invalid');
  const selected = getGallerySelection(
    products,
    'bg',
    url.searchParams.get('category'),
    url.searchParams.get('subcategory')
  );
  assert.equal(selected.activeCategory, 'jewelry');
  assert.equal(selected.categories.get('jewelry'), 'Бижута');
});

test('detail category breadcrumb links to the current eligible category hierarchy', () => {
  const products = eligibleProducts([
    document('stud-piece', { category: stud }),
    document('root-piece', { category: furnitureRoot }),
    document('invalid-parent', {
      category: { ...drop, parent: { ...jewelryRoot, hasParent: true } },
    }),
    document('uncategorized', { category: null }),
    document('untitled-category', {
      category: { _id: 'missing-title', title: { en: '', bg: ' ' } },
    }),
  ]);
  assert.equal(getProductCategoryPath(products[0]), '/gallery?category=jewelry&subcategory=stud');
  assert.equal(
    getGallerySelection(products, 'bg', 'jewelry', 'stud').filteredProducts[0]._id,
    'stud-piece'
  );
  assert.equal(getProductCategoryPath(products[1]), '/gallery?category=furniture');
  assert.equal(getProductCategoryPath(products[2]), '/gallery?category=drop');
  assert.equal(getProductCategoryPath(products[3]), null);
  assert.equal(getProductCategoryPath(products[4]), null);
});

test('detail facts omit absent and blank fields, retaining meaningful labels and trimmed values', () => {
  const [piece, sparse] = eligibleProducts([
    document('complete', {
      materials: [' Genuine leather ', ' ', 'Steel'],
      size: ' 12 × 6 mm ',
      productNumber: ' PRL-001 ',
    }),
    document('sparse', { materials: ['  '], size: ' ', productNumber: null }),
  ]);
  assert.deepEqual(getProductFacts(piece), [
    { label: 'materials', value: 'Genuine leather · Steel' },
    { label: 'size', value: '12 × 6 mm' },
    { label: 'productNumber', value: 'PRL-001' },
  ]);
  assert.deepEqual(getProductFacts(sparse), []);
  assert.deepEqual(getProductFacts({ ...sparse, size: '12 mm' }), [
    { label: 'size', value: '12 mm' },
  ]);
});

test('larger catalog prebuild stays bounded while category pagination and every detail remain available', () => {
  const roots = [
    { _id: 'jewelry', title: { en: 'Jewelry', bg: 'Бижута' } },
    { _id: 'furniture', title: { en: 'Furniture', bg: 'Мебели' } },
    { _id: 'accessories', title: { en: 'Accessories', bg: 'Аксесоари' } },
  ];
  const products = eligibleProducts(Array.from({ length: 120 }, (_, i) =>
    document('piece-' + i, { category: roots[i % roots.length] })
  ));
  const { paths, fallback } = getGalleryPaths(products);
  assert.equal(paths.length, 24);
  assert.equal(fallback, 'blocking');
  assert.deepEqual(paths[0], { params: { slug: 'piece-0' }, locale: 'en' });
  assert.equal(paths.some(({ params }) => params.slug === 'piece-119'), false);
  assert.equal(getProductPage(products, 'piece-119').props.product._id, 'piece-119');
  for (const locale of ['en', 'bg']) {
    assert.equal(getGallerySelection(products, locale, null).filteredProducts.length, 120);
    assert.equal(getGallerySelection(products, locale, 'furniture').filteredProducts.length, 40);
    const selection = getGallerySelection(products, locale, 'furniture');
    assert.equal(selection.categories.size, 3);
    const first = getGalleryPage(selection.filteredProducts, '1');
    const last = getGalleryPage(selection.filteredProducts, '4');
    assert.equal(first.items.length, 12);
    assert.equal(last.items.length, 4);
    assert.equal(last.total, 40);
    assert.equal(new Set([...first.items, ...last.items].map((p) => p._id)).size, 16);
  }
});
