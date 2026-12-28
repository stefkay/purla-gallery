import { useTranslation } from '@/utils/translation';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import Head from 'next/head';
import type { Product } from '@/types/product';
import { getLocale } from '@/types/locale';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import { GALLERY_REVALIDATE_SECONDS, getProductPath, getProductTitle } from '@/utils/catalog';
import { urlFor } from '@/sanity/lib/imageUrl';

export async function getStaticProps() {
  const products = await fetchGalleryProducts();
  return { props: { products }, revalidate: GALLERY_REVALIDATE_SECONDS };
}

export default function Home({ products }: { products: Product[] }) {
  const t = useTranslation();
  const { locale: rawLocale } = useRouter();
  const locale = getLocale(rawLocale);
  const hero = products[0];
  // Show the whole small collection; with a larger catalog, avoid repeating the hero.
  const featured = products.length > 3 ? products.slice(1, 4) : products.slice(0, 3);
  const title = (piece: Product) => getProductTitle(piece, locale);

  return (
    <div className="home-page">
      <Head>
        <title>{t.siteTitle}</title>
        <meta name="description" content={t.siteDescription} />
      </Head>
      <section className={hero ? 'home-hero home-hero--with-image' : 'home-hero'}>
        <div className="home-hero-copy">
          <h1 className="home-title">{t.homeHeadline}</h1>
          <p className="home-intro">{t.homeIntro}</p>
          <Link href={hero ? '/gallery' : '/contact'} className="editorial-cta">
            {hero ? t.exploreGallery : t.contact}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {hero && (
          <Link
            href={getProductPath(hero)}
            className="group home-hero-link"
            aria-label={`${title(hero)} — ${t.viewDetails}`}
          >
            <div className="home-hero-image">
              <Image
                src={urlFor(hero.images[0]).width(1600).url()}
                alt={hero.images[0].alt || title(hero)}
                fill
                preload
                sizes="(max-width: 1023px) 100vw, 60vw"
                className="home-photo"
              />
            </div>
            <div className="home-image-caption">
              <span className="min-w-0 break-words">{title(hero)}</span>
              <span aria-hidden="true" className="shrink-0">↗</span>
            </div>
          </Link>
        )}
      </section>

      {featured.length > 1 && (
        <section className="home-featured" aria-labelledby="featured-title">
          <div className="section-heading">
            <h2 id="featured-title" className="home-featured-title">
              {t.selectedPieces}
            </h2>
            <Link href="/gallery" className="section-link">
              {t.allPieces} <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div
            className={`home-featured-grid ${featured.length === 2 ? 'home-featured-grid--pair' : ''}`}
          >
            {featured.map((piece) => {
              const image =
                piece._id === hero?._id
                  ? (piece.images[1] ?? piece.thumbnail ?? piece.images[0])
                  : (piece.thumbnail ?? piece.images[0]);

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
                        alt={image.alt || title(piece)}
                        fill
                        sizes={
                          featured.length === 2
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
    </div>
  );
}
