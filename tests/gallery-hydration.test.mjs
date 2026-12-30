import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { useHydrated } from '../src/hooks/useHydrated.ts';
import { getGallerySelection } from '../src/utils/catalog.ts';

const products = [
  { _id: 'stud', category: { _id: 'jewelry', title: { en: 'Jewelry' } } },
  { _id: 'chair', category: { _id: 'furniture', title: { en: 'Furniture' } } },
];

function InitialGallery({ category, subcategory }) {
  const hydrated = useHydrated();
  const { activeCategory, filteredProducts } = getGallerySelection(
    products,
    'en',
    hydrated ? category : null,
    hydrated ? subcategory : null
  );
  return createElement('div', null, activeCategory, filteredProducts.map((p) => p._id).join(','));
}

test('static gallery markup does not depend on initial browser query before hydration', () => {
  const initial = renderToString(createElement(InitialGallery));
  assert.match(initial, /stud,chair/);
  for (const category of ['jewelry', 'furniture', 'missing', ['jewelry', 'furniture']]) {
    assert.equal(
      renderToString(createElement(InitialGallery, { category, subcategory: 'stud' })),
      initial
    );
  }
});
