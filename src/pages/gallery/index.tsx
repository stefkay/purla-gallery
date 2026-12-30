import type { Product } from '@/types/product';
import PageSEO from '@/components/PageSEO';
import { getIndexableOrigin } from '@/utils/seo';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import {
  GALLERY_REVALIDATE_SECONDS,
  getGalleryPath,
  getGallerySelection,
  getProductPath,
  getProductTitle,
} from '@/utils/catalog';
import { useRouter } from 'next/router';
import { useTranslation } from '@/utils/translation';
import { getLocale, getLocalizedText } from '@/types/locale';
import ProductCard from '@/components/ProductCard';
import { useState } from 'react';
import { useHydrated } from '@/hooks/useHydrated';
import Link from 'next/link';
import Image from 'next/image';
import { urlFor } from '@/sanity/lib/imageUrl';

export async function getStaticProps() {
  const products = await fetchGalleryProducts();
  return {
    props: { products, siteOrigin: getIndexableOrigin() },
    revalidate: GALLERY_REVALIDATE_SECONDS,
  };
}

const Gallery = ({ products, siteOrigin }: { products: Product[]; siteOrigin: string | null }) => {
  const router = useRouter();
  const locale = getLocale(router.locale);
  const t = useTranslation();
  const cover = products[0]?.thumbnail ?? products[0]?.images[0];
  const hydrated = useHydrated();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const { categories, activeCategory, subcategories, activeSubcategory, filteredProducts } =
    getGallerySelection(
      products,
      locale,
      hydrated ? router.query.category : null,
      hydrated ? router.query.subcategory : null
    );
  const filters: [string | null, string][] = [[null, t.allPieces], ...categories.entries()];

  const subfilters: [string | null, string][] = [
    [null, t.allInCategory],
    ...subcategories.entries(),
  ];

  const gridClass =
    filteredProducts.length === 1
      ? ' gallery-grid--single'
      : filteredProducts.length === 2
        ? ' gallery-grid--pair'
        : '';
  const imageSizes =
    filteredProducts.length === 1
      ? '(max-width: 639px) 100vw, 576px'
      : filteredProducts.length === 2
        ? '(max-width: 479px) 100vw, 50vw'
        : '(max-width: 479px) 100vw, (max-width: 1023px) 50vw, 33vw';

  return (
    <div className="gallery-page">
      <PageSEO
        title={t.galleryMetaTitle}
        description={t.galleryMetaDescription}
        path="/gallery"
        locale={locale}
        siteOrigin={siteOrigin}
        image={
          cover
            ? {
                url: urlFor(cover).width(1200).url(),
                alt: cover.alt || getProductTitle(products[0], locale),
              }
            : undefined
        }
      />
      <div className="gallery-heading">
        <h1 className="gallery-title">{t.gallery}</h1>
      </div>
      {products.length > 0 && (
        <div className="gallery-toolbar">
          {!!categories.size && (
            <div className="flex min-w-0 flex-col gap-3">
              <div role="group" aria-label={t.galleryFilters} className="gallery-filters">
                {filters.map(([key, label]) => (
                  <Link
                    key={key === null ? 'all-pieces' : `category-${key}`}
                    href={getGalleryPath(key)}
                    shallow
                    scroll={false}
                    prefetch={false}
                    aria-current={activeCategory === key ? 'true' : undefined}
                    className={`gallery-filter-button ${activeCategory === key ? 'gallery-filter-active' : 'gallery-filter-inactive'}`}
                  >
                    {label}
                  </Link>
                ))}
              </div>
              {!!subcategories.size && (
                <div
                  role="group"
                  aria-label={t.gallerySubcategoryFilters}
                  className="gallery-filters"
                >
                  {subfilters.map(([key, label]) => (
                    <Link
                      key={key === null ? 'all-in-category' : `subcategory-${key}`}
                      href={getGalleryPath(activeCategory, key)}
                      shallow
                      scroll={false}
                      prefetch={false}
                      aria-current={activeSubcategory === key ? 'true' : undefined}
                      className={`gallery-filter-button ${activeSubcategory === key ? 'gallery-filter-active' : 'gallery-filter-inactive'}`}
                    >
                      {label}
                    </Link>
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
      )}
      <p role="status" className="gallery-count">
        {filteredProducts.length}{' '}
        {filteredProducts.length === 1 ? t.pieceCountSingle : t.pieceCount}
      </p>
      <div
        key={`${view}-${activeCategory}-${activeSubcategory}`}
        className={
          view === 'grid'
            ? `gallery-results gallery-grid${gridClass}`
            : 'gallery-results border-t editorial-rule'
        }
      >
        {filteredProducts.map((product) =>
          view === 'grid' ? (
            <ProductCard key={product._id} product={product} locale={locale} sizes={imageSizes} />
          ) : (
            <Link
              key={product._id}
              href={getProductPath(product)}
              className="group gallery-index-row"
            >
              <div className="gallery-index-image">
                {product.images?.[0] && (
                  <Image
                    src={urlFor(product.thumbnail ?? product.images[0])
                      .width(240)
                      .height(300)
                      .url()}
                    alt={
                      (product.thumbnail ?? product.images[0]).alt ||
                      getProductTitle(product, locale)
                    }
                    fill
                    sizes="(max-width: 639px) 64px, 96px"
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
