import { fetchAnnouncementSnapshot } from '@/sanity/lib/announcement';
import { getImageAlt } from '@/utils/imageAlt';
import type { PieceCard } from '@/types/product';
import PageSEO from '@/components/PageSEO';
import { getIndexableOrigin } from '@/utils/seo';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import {
  GALLERY_REVALIDATE_SECONDS,
  getGalleryPath,
  getGallerySelection,
  getProductPath,
  getProductTitle,
  toPieceCard,
} from '@/utils/catalog';
import { useRouter } from 'next/router';
import { useTranslation } from '@/utils/translation';
import { getLocale, getLocalizedText } from '@/types/locale';
import ProductCard from '@/components/ProductCard';
import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@/hooks/useHydrated';
import Link from 'next/link';
import Image from 'next/image';
import { urlFor } from '@/sanity/lib/imageUrl';
import { getGalleryImageSizes } from '@/utils/imageSizes';
import { getGalleryPage } from '@/utils/pagination';
import GalleryPagination from '@/components/GalleryPagination';

export async function getStaticProps() {
  const [catalog, announcementSnapshot] = await Promise.all([
    fetchGalleryProducts(),
    fetchAnnouncementSnapshot(),
  ]);
  const products = catalog.map((product) => toPieceCard(product));
  return {
    props: { products, announcementSnapshot, siteOrigin: getIndexableOrigin() },
    revalidate: GALLERY_REVALIDATE_SECONDS,
  };
}

const Gallery = ({
  products,
  siteOrigin,
}: {
  products: PieceCard[];
  siteOrigin: string | null;
}) => {
  const router = useRouter();
  const locale = getLocale(router.locale);
  const t = useTranslation();
  const cover = products[0]?.image;
  const hydrated = useHydrated();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const { categories, activeCategory, subcategories, activeSubcategory, filteredProducts } =
    getGallerySelection(
      products,
      locale,
      hydrated ? router.query.category : null,
      hydrated ? router.query.subcategory : null
    );
  const { page, pageCount, total, start, end, items } = getGalleryPage(
    filteredProducts,
    hydrated ? router.query.page : null
  );
  const resultsCount = useRef<HTMLParagraphElement>(null);
  const paginationRequested = useRef(false);

  // Only explicit pagination navigation moves focus, not initial hydration,
  // category selection, view toggles or browser history traversal.
  useEffect(() => {
    if (!paginationRequested.current) return;
    paginationRequested.current = false;
    resultsCount.current?.focus({ preventScroll: true });
    resultsCount.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [page]);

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
  const imageSizes = getGalleryImageSizes(filteredProducts.length);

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
                alt: getImageAlt(cover, locale, getProductTitle(products[0], locale)),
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
      <p ref={resultsCount} role="status" tabIndex={-1} className="gallery-count">
        {pageCount > 1
          ? t.galleryCountRange
              .replace('{start}', String(start))
              .replace('{end}', String(end))
              .replace('{total}', String(total))
          : `${total} ${total === 1 ? t.pieceCountSingle : t.pieceCount}`}
      </p>
      <div
        key={`${view}-${activeCategory}-${activeSubcategory}-${page}`}
        className={
          view === 'grid'
            ? `gallery-results gallery-grid${gridClass}`
            : 'gallery-results border-t editorial-rule'
        }
      >
        {items.map((product, index) =>
          view === 'grid' ? (
            <ProductCard
              key={product._id}
              product={product}
              locale={locale}
              sizes={imageSizes}
              eager={index === 0}
            />
          ) : (
            <Link
              key={product._id}
              href={getProductPath(product)}
              prefetch={false}
              className="group gallery-index-row"
            >
              <div className="gallery-index-image">
                <Image
                  src={urlFor(product.image).width(240).height(300).url()}
                  alt={getImageAlt(product.image, locale, getProductTitle(product, locale))}
                  fill
                  sizes="(max-width: 639px) 64px, 96px"
                  className="gallery-index-photo"
                />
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
      {pageCount > 1 && (
        <GalleryPagination
          category={activeCategory}
          subcategory={activeSubcategory}
          page={page}
          pageCount={pageCount}
          onNavigate={() => {
            paginationRequested.current = true;
          }}
        />
      )}
      {!filteredProducts.length && <p className="py-16 text-text-secondary">{t.noPieces}</p>}
    </div>
  );
};

export default Gallery;
