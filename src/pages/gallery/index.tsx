import type { Product } from '@/types/product';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import {
  GALLERY_REVALIDATE_SECONDS,
  getGallerySelection,
  getProductPath,
  getProductTitle,
} from '@/utils/catalog';
import { useRouter } from 'next/router';
import { useTranslation } from '@/utils/translation';
import { getLocale, getLocalizedText } from '@/types/locale';
import ProductCard from '@/components/ProductCard';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { urlFor } from '@/sanity/lib/imageUrl';

export async function getStaticProps() {
  const products = await fetchGalleryProducts();
  return { props: { products }, revalidate: GALLERY_REVALIDATE_SECONDS };
}

const Gallery = ({ products }: { products: Product[] }) => {
  const router = useRouter();
  const locale = getLocale(router.locale);
  const t = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const { categories, activeCategory, subcategories, activeSubcategory, filteredProducts } =
    getGallerySelection(products, locale, selectedCategory, selectedSubcategory);
  const filters: [string | null, string][] = [[null, t.allPieces], ...categories.entries()];

  const subfilters: [string | null, string][] = [
    [null, t.allInCategory],
    ...subcategories.entries(),
  ];

  return (
    <div className="gallery-page">
      <div className="gallery-heading">
        <h1 className="mobile-menu-link sm:text-6xl">{t.gallery}</h1>
      </div>
      <div className="gallery-toolbar">
        {!!categories.size && (
          <div className="flex min-w-0 flex-col gap-3">
            <div role="group" aria-label={t.galleryFilters} className="gallery-filters">
              {filters.map(([key, label]) => (
                <button
                  key={key === null ? 'all-pieces' : `category-${key}`}
                  type="button"
                  aria-pressed={activeCategory === key}
                  onClick={() => {
                    setSelectedCategory(key);
                    setSelectedSubcategory(null);
                  }}
                  className={`gallery-filter-button ${activeCategory === key ? 'gallery-filter-active' : 'gallery-filter-inactive'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {!!subcategories.size && (
              <div
                role="group"
                aria-label={t.gallerySubcategoryFilters}
                className="gallery-filters"
              >
                {subfilters.map(([key, label]) => (
                  <button
                    key={key === null ? 'all-in-category' : `subcategory-${key}`}
                    type="button"
                    aria-pressed={activeSubcategory === key}
                    onClick={() => setSelectedSubcategory(key)}
                    className={`gallery-filter-button ${activeSubcategory === key ? 'gallery-filter-active' : 'gallery-filter-inactive'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div role="group" aria-label={t.galleryView} className="gallery-view-toggle">
          {(['grid', 'list'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={view === mode}
              onClick={() => setView(mode)}
              className={`gallery-view-button ${view === mode ? 'gallery-filter-active' : 'gallery-view-inactive'}`}
            >
              {mode === 'grid' ? t.gridView : t.listView}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="gallery-count">
        {filteredProducts.length}{' '}
        {filteredProducts.length === 1 ? t.pieceCountSingle : t.pieceCount}
      </p>
      <div
        key={`${view}-${activeCategory}-${activeSubcategory}`}
        className={
          view === 'grid'
            ? 'gallery-results gallery-grid'
            : 'gallery-results border-t editorial-rule'
        }
      >
        {filteredProducts.map((product, index) =>
          view === 'grid' ? (
            <ProductCard
              key={product._id}
              product={product}
              locale={locale}
              wide={filteredProducts.length >= 6 && index % 6 === 0}
            />
          ) : (
            <Link
              key={product._id}
              href={getProductPath(product)}
              className="group gallery-index-row"
            >
              <div className="gallery-index-image">
                {product.images?.[0] && (
                  <Image
                    src={urlFor(product.images[0]).width(240).height(300).url()}
                    alt={product.images[0].alt || getProductTitle(product, locale)}
                    fill
                    sizes="96px"
                    className="gallery-index-photo"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="gallery-index-title">{getProductTitle(product, locale)}</h2>
                <p className="piece-materials">
                  {getLocalizedText(product.category?.title, locale)}
                </p>
                {product.materials?.length ? (
                  <p className="mt-2 text-xs text-text-secondary">
                    {product.materials.join(' · ')}
                  </p>
                ) : null}
              </div>
              <span aria-hidden="true" className="text-xl">
                ↗
              </span>
            </Link>
          )
        )}
      </div>
      {!filteredProducts.length && <p className="py-16 text-text-secondary">{t.noPieces}</p>}
    </div>
  );
};

export default Gallery;
