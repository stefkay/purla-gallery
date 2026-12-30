import { BRAND } from '@/config/brand';
import Head from 'next/head';
import type { Locale } from '@/types/locale';
import { getAlternateUrls, getLocalizedUrl } from '@/utils/seo';

interface PageSEOProps {
  title: string;
  description: string;
  path: string;
  locale: Locale;
  siteOrigin: string | null;
  image?: { url: string; alt: string };
  structuredData?: Record<string, unknown>;
}

export default function PageSEO({
  title,
  description,
  path,
  locale,
  siteOrigin,
  image,
  structuredData,
}: PageSEOProps) {
  const canonical = siteOrigin ? getLocalizedUrl(siteOrigin, path, locale) : null;
  const alternates = siteOrigin ? getAlternateUrls(siteOrigin, path) : null;

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" key="description" content={description} />
      <meta
        name="robots"
        key="robots"
        content={siteOrigin ? 'index, follow' : 'noindex, nofollow'}
      />
      {canonical && <link rel="canonical" key="canonical" href={canonical} />}
      {alternates &&
        Object.entries(alternates).map(([lang, url]) => (
          <link rel="alternate" hrefLang={lang} href={url} key={`hreflang-${lang}`} />
        ))}
      <meta property="og:type" key="og:type" content="website" />
      <meta property="og:site_name" key="og:site_name" content={BRAND.name} />
      <meta property="og:title" key="og:title" content={title} />
      <meta property="og:description" key="og:description" content={description} />
      <meta property="og:locale" key="og:locale" content={locale === 'bg' ? 'bg_BG' : 'en_GB'} />
      <meta
        property="og:locale:alternate"
        key="og:locale:alternate"
        content={locale === 'bg' ? 'en_GB' : 'bg_BG'}
      />
      {canonical && <meta property="og:url" key="og:url" content={canonical} />}
      {image && <meta property="og:image" key="og:image" content={image.url} />}
      {image && <meta property="og:image:alt" key="og:image:alt" content={image.alt} />}
      <meta
        name="twitter:card"
        key="twitter:card"
        content={image ? 'summary_large_image' : 'summary'}
      />
      <meta name="twitter:title" key="twitter:title" content={title} />
      <meta name="twitter:description" key="twitter:description" content={description} />
      {image && <meta name="twitter:image" key="twitter:image" content={image.url} />}
      {image && <meta name="twitter:image:alt" key="twitter:image:alt" content={image.alt} />}
      {structuredData && (
        <script type="application/ld+json" key="structured-data">
          {JSON.stringify(structuredData).replace(/</g, '\\u003c')}
        </script>
      )}
    </Head>
  );
}
