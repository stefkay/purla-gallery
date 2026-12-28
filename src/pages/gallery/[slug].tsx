import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import { getGalleryPaths, getProductPage, getProductPath, getProductTitle, type ProductPageProps } from '@/utils/catalog';
import { urlFor } from '@/sanity/lib/imageUrl';
import Image from 'next/image';
import Link from 'next/link';
import { getLocale, getLocalizedText } from '@/types/locale';
import { GetStaticPaths, GetStaticProps } from 'next';
import ProductSEO from '@/components/ProductSEO';
import { useRouter } from 'next/router';
import { useTranslation } from '@/utils/translation';
import ProductCard from '@/components/ProductCard';
import ImageLightbox from '@/components/ImageLightbox';

export const getStaticPaths: GetStaticPaths = async () => {
  return getGalleryPaths(await fetchGalleryProducts());
};

export const getStaticProps: GetStaticProps<ProductPageProps> = async ({ params }) => {
  return getProductPage(await fetchGalleryProducts(), params?.slug);
};

export default function ProductPage({ product, previous, next, related }: ProductPageProps) {
  const router = useRouter();
  const locale = getLocale(router.locale);
  const t = useTranslation();
  const title = getProductTitle(product, locale);
  const description = getLocalizedText(product.description, locale);
  const category = getLocalizedText(product.category?.title, locale);
  const image = product.images?.[0];
  const metadata = [
    product.size ? `${t.size}: ${product.size}` : null,
    product.materials?.length ? product.materials.join(' · ') : null,
  ].filter(Boolean);

  return (
    <>
      <ProductSEO product={product} locale={locale} />

      <article className="detail-page">
        <div className="detail-breadcrumb">
          <Link href="/gallery" className="detail-back-link">
            ← {t.gallery}
          </Link>
          <span className="eyebrow">{category || 'Purla Gallery'}</span>
        </div>

        <div className="detail-hero">
          <div className="lg:max-w-[760px]">
            {image && (
              <div className="detail-hero-frame">
                <Image
                  src={urlFor(image).width(1600).height(2000).url()}
                  alt={image.alt || title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 65vw"
                  priority
                  className="object-cover"
                />
              </div>
            )}
          </div>

          <div className="detail-information">
            <div>
              {product.productNumber && <p className="eyebrow mb-5">{product.productNumber}</p>}
              <h1 className="detail-title">{title}</h1>
              {description && <p className="detail-description">{description}</p>}
            </div>

            {metadata.length > 0 && (
              <dl className="detail-metadata">
                {metadata.map((item) => (
                  <div key={item} className="detail-metadata-row">
                    <dd className="text-text-secondary">{item}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-8">
              <Link
                href={{ pathname: '/contact', query: { piece: product._id } }}
                className="inquiry-button"
              >
                {t.inquireAboutPiece} <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>

        {product.images?.length > 0 && (
          <section className="detail-story" aria-labelledby="image-story-title">
            <div className="detail-story-heading">
              <h2 id="image-story-title" className="section-title">
                {t.gallery}
              </h2>
              <p className="detail-story-hint">{t.imageStoryHint}</p>
            </div>
            <ImageLightbox key={product._id} images={product.images} title={title} />
          </section>
        )}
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
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {related.map((piece) => (
                <ProductCard key={piece._id} product={piece} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
