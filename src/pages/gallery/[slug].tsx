import { fetchAnnouncementSnapshot } from '@/sanity/lib/announcement';
import type { AnnouncementSnapshot } from '@/utils/announcement';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import {
  getGalleryPaths,
  getProductCategoryPath,
  getProductFacts,
  getProductPage,
  getProductPath,
  getProductTitle,
  type ProductPageProps,
} from '@/utils/catalog';
import Link from 'next/link';
import { getLocale, getLocalizedText } from '@/types/locale';
import { GetStaticPaths, GetStaticProps } from 'next';
import ProductSEO from '@/components/ProductSEO';
import { getIndexableOrigin } from '@/utils/seo';
import { useRouter } from 'next/router';
import { useTranslation } from '@/utils/translation';
import ProductCard from '@/components/ProductCard';
import ImageLightbox from '@/components/ImageLightbox';
import { getInquiryConfig } from '@/server/inquiry';
import { formatCatalogPrice } from '@/utils/price';

type DetailPageProps = ProductPageProps & {
  announcementSnapshot: AnnouncementSnapshot | null;
  contactAvailable: boolean;
  siteOrigin: string | null;
  formattedPrice: string | null;
};

export const getStaticPaths: GetStaticPaths = async () => {
  return getGalleryPaths(await fetchGalleryProducts());
};

export const getStaticProps: GetStaticProps<DetailPageProps> = async ({
  params,
  locale,
  defaultLocale,
}) => {
  const [products, announcementSnapshot] = await Promise.all([
    fetchGalleryProducts(),
    fetchAnnouncementSnapshot(),
  ]);
  const result = getProductPage(products, params?.slug);
  if (!('props' in result)) return result;
  const props = await result.props;
  return {
    ...result,
    props: {
      ...props,
      announcementSnapshot,
      // Format once for the route locale so SSR and hydration use the same string.
      formattedPrice: formatCatalogPrice(props.product.priceEur, locale ?? defaultLocale ?? 'en'),
      contactAvailable: Boolean(getInquiryConfig()),
      siteOrigin: getIndexableOrigin(),
    },
  };
};

export default function ProductPage({
  product,
  previous,
  next,
  related,
  contactAvailable,
  siteOrigin,
  formattedPrice,
}: DetailPageProps) {
  const router = useRouter();
  const locale = getLocale(router.locale);
  const t = useTranslation();
  const title = getProductTitle(product, locale);
  const description = getLocalizedText(product.description, locale);
  const category = getLocalizedText(product.category?.title, locale);
  const categoryPath = getProductCategoryPath(product);
  const facts = getProductFacts(product);

  return (
    <>
      <ProductSEO product={product} locale={locale} siteOrigin={siteOrigin} />

      <article className="detail-page">
        <nav className="detail-breadcrumb" aria-label={t.pieceBreadcrumb}>
          <Link href="/gallery" className="detail-back-link">
            ← {t.gallery}
          </Link>
          {category && categoryPath && (
            <Link href={categoryPath} className="detail-category-link">
              <span className="min-w-0 break-words">{category}</span>
              <span aria-hidden="true" className="shrink-0">
                ↗
              </span>
            </Link>
          )}
        </nav>

        <div className="detail-hero">
          <ImageLightbox key={product._id} images={product.images} title={title} locale={locale} />

          <div className="detail-information">
            <h1 className="detail-title">{title}</h1>
            {formattedPrice !== null && (
              <p className="detail-price">
                <span className="sr-only">{t.price}: </span>
                {formattedPrice}
              </p>
            )}
            {description && <p className="detail-description">{description}</p>}

            {contactAvailable && (
              <Link
                href={{ pathname: '/contact', query: { piece: product._id } }}
                className="detail-inquiry inquiry-button"
              >
                <span>{t.inquireAboutPiece}</span>
                <span aria-hidden="true">↗</span>
              </Link>
            )}

            {facts.length > 0 && (
              <dl className="detail-metadata">
                {facts.map(({ label, value }) => (
                  <div key={label} className="detail-metadata-row">
                    <dt>{t[label]}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        {(previous || next) && (
          <nav aria-label={t.pieceNavigation} className="detail-navigation">
            <div>
              {previous && (
                <Link href={getProductPath(previous)} className="detail-navigation-link">
                  <span className="eyebrow">← {t.previousPiece}</span>
                  <span>{getProductTitle(previous, locale)}</span>
                </Link>
              )}
            </div>
            <div className="text-right">
              {next && (
                <Link href={getProductPath(next)} className="detail-navigation-link">
                  <span className="eyebrow">{t.nextPiece} →</span>
                  <span>{getProductTitle(next, locale)}</span>
                </Link>
              )}
            </div>
          </nav>
        )}
        {related.length > 0 && (
          <section className="detail-related" aria-labelledby="related-title">
            <h2 id="related-title" className="mb-8 font-heading text-3xl">
              {t.relatedPieces}
            </h2>
            <div className="grid grid-cols-1 gap-x-4 gap-y-8 min-[480px]:grid-cols-2 sm:grid-cols-3 lg:gap-x-6">
              {related.map((piece) => (
                <ProductCard
                  key={piece._id}
                  product={piece}
                  locale={locale}
                  headingLevel="h3"
                  sizes="(max-width: 479px) 100vw, (max-width: 639px) 50vw, 33vw"
                />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
