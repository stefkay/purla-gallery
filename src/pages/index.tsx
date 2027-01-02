import { fetchAnnouncementSnapshot } from '@/sanity/lib/announcement';
import type { AnnouncementSnapshot } from '@/utils/announcement';
import { getImageAlt } from '@/utils/imageAlt';
import { BRAND } from '@/config/brand';
import { useTranslation } from '@/utils/translation';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import PageSEO from '@/components/PageSEO';
import { getIndexableOrigin } from '@/utils/seo';
import type { GetStaticProps } from 'next';
import type { PieceLink } from '@/types/product';
import { getLocale } from '@/types/locale';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import { fetchHomepageSettings } from '@/sanity/lib/homepage';
import { getHomepageProps, type HomepageProps } from '@/utils/homepage';
import { GALLERY_REVALIDATE_SECONDS, getProductPath, getProductTitle } from '@/utils/catalog';
import { urlFor } from '@/sanity/lib/imageUrl';
import { getInquiryConfig } from '@/server/inquiry';

type HomePageProps = HomepageProps & {
  contactAvailable: boolean;
  siteOrigin: string | null;
  announcementSnapshot: AnnouncementSnapshot | null;
};

export const getStaticProps: GetStaticProps<HomePageProps> = async ({ locale }) => {
  const [products, settings, announcementSnapshot] = await Promise.all([
    fetchGalleryProducts(),
    fetchHomepageSettings(),
    fetchAnnouncementSnapshot(),
  ]);
  return {
    props: {
      ...getHomepageProps(products, settings, getLocale(locale)),
      announcementSnapshot,
      contactAvailable: Boolean(getInquiryConfig()),
      siteOrigin: getIndexableOrigin(),
    },
    revalidate: GALLERY_REVALIDATE_SECONDS,
  };
};

export default function Home({
  heroProduct,
  heroImage,
  featured,
  discovery,
  headline,
  description,
  hasProducts,
  story,
  contactAvailable,
  siteOrigin,
}: HomePageProps) {
  const t = useTranslation();
  const { locale: rawLocale } = useRouter();
  const locale = getLocale(rawLocale);
  const title = (piece: PieceLink) => getProductTitle(piece, locale);
  const heroPhoto = heroImage && (
    <div className="home-hero-image">
      <Image
        src={urlFor(heroImage).width(1600).height(1280).url()}
        alt={getImageAlt(heroImage, locale, heroProduct ? title(heroProduct) : '')}
        fill
        preload
        fetchPriority="high"
        sizes="(max-width: 1023px) 100vw, 60vw"
        className="home-photo"
      />
    </div>
  );

  return (
    <div className="home-page">
      <PageSEO
        title={t.siteTitle}
        description={t.siteDescription}
        path="/"
        locale={locale}
        siteOrigin={siteOrigin}
        image={
          heroImage
            ? {
                url: urlFor(heroImage).width(1200).url(),
                alt: getImageAlt(heroImage, locale, heroProduct ? title(heroProduct) : t.siteTitle),
              }
            : undefined
        }
        structuredData={
          siteOrigin && locale === 'en'
            ? {
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: BRAND.name,
                url: siteOrigin + '/',
              }
            : undefined
        }
      />
      <section className={heroImage ? 'home-hero home-hero--with-image' : 'home-hero'}>
        <div className="home-hero-copy">
          <h1 className="home-title">{headline ?? t.homeHeadline}</h1>
          <p className="home-intro">{description ?? t.homeIntro}</p>
          <Link href={hasProducts ? '/gallery' : '/contact'} className="editorial-cta">
            {hasProducts ? t.exploreGallery : t.contact}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {heroProduct && heroPhoto ? (
          <Link
            href={getProductPath(heroProduct)}
            className="group home-hero-link"
            aria-label={`${title(heroProduct)} — ${t.viewDetails}`}
          >
            {heroPhoto}
            <div className="home-image-caption">
              <span className="min-w-0 break-words">{title(heroProduct)}</span>
              <span aria-hidden="true" className="shrink-0">
                ↗
              </span>
            </div>
          </Link>
        ) : (
          heroPhoto
        )}
      </section>

      {discovery.length > 0 && (
        <section className="home-discovery" aria-labelledby="discovery-title">
          <h2 id="discovery-title" className="home-discovery-title">
            {t.exploreCategories}
          </h2>
          <div className="home-discovery-links">
            {discovery.map(({ title, href }) => (
              <Link key={href} href={href} className="group home-discovery-link">
                <span className="min-w-0 break-words">{title}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
                >
                  ↗
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="home-featured" aria-labelledby="featured-title">
          <div className="section-heading">
            <h2 id="featured-title" className="home-section-title">
              {t.selectedPieces}
            </h2>
            <Link href="/gallery" className="section-link">
              {t.allPieces} <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div
            className={`home-featured-grid ${featured.length === 1 ? 'home-featured-grid--single' : featured.length === 2 ? 'home-featured-grid--pair' : ''}`}
          >
            {featured.map((piece) => {
              const image = piece.image;

              return (
                <article key={piece._id} className="min-w-0">
                  <Link
                    href={getProductPath(piece)}
                    className="group home-feature-link"
                    aria-label={`${title(piece)} — ${t.viewDetails}`}
                  >
                    <div className="home-feature-image">
                      <Image
                        src={urlFor(image).width(1200).url()}
                        alt={getImageAlt(image, locale, title(piece))}
                        fill
                        sizes={
                          featured.length === 1
                            ? '(max-width: 639px) 100vw, 576px'
                            : featured.length === 2
                              ? '(max-width: 639px) 100vw, 50vw'
                              : '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw'
                        }
                        className="home-photo"
                      />
                    </div>
                    <div className="piece-summary">
                      <h3 className="home-piece-title">{title(piece)}</h3>
                      <span aria-hidden="true">↗</span>
                    </div>
                    {piece.materials?.length ? (
                      <p className="piece-materials">{piece.materials.join(' · ')}</p>
                    ) : null}
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {story && (
        <section
          className={story.image ? 'home-story home-story--with-image' : 'home-story'}
          aria-labelledby="story-title"
        >
          {story.image && (
            <div className="home-story-image">
              <Image
                src={urlFor(story.image).width(1400).height(1050).url()}
                alt={getImageAlt(story.image, locale)}
                fill
                sizes="(max-width: 1023px) 100vw, 52vw"
                className="object-cover"
              />
            </div>
          )}
          <div className="home-story-copy">
            <h2 id="story-title" className="home-section-title">
              {story.title ?? t.homeStoryTitle}
            </h2>
            <div className="home-story-paragraphs">
              {story.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>
      )}

      {contactAvailable && (
        <section className="home-contact" aria-labelledby="home-contact-title">
          <h2 id="home-contact-title" className="home-section-title">
            {t.homeContactTitle}
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed sm:text-lg">
            {t.contactIntro}
          </p>
          <Link href="/contact" className="editorial-cta">
            {t.homeContactLink}
            <span aria-hidden="true">↗</span>
          </Link>
        </section>
      )}
    </div>
  );
}
