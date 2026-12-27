import Head from 'next/head';
import { urlFor } from '@/sanity/lib/imageUrl';
import type { Product } from '@/types/product';
import { getLocalizedText, type Locale } from '@/types/locale';
import { getProductPath, getProductTitle } from '@/utils/catalog';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '');

interface ProductSEOProps {
  product: Product;
  locale: Locale;
}

export default function ProductSEO({ product, locale }: ProductSEOProps) {
  const title = getProductTitle(product, locale);
  const metaTitle = getLocalizedText(product.metaTitle, locale) ?? title;
  const description =
    getLocalizedText(product.metaDescription, locale) ??
    getLocalizedText(product.description, locale);
  const images = [
    ...(product.thumbnail ? [urlFor(product.thumbnail).url()] : []),
    ...product.images.map((image) => urlFor(image).url()),
  ];
  const url = siteUrl
    ? `${siteUrl}${locale === 'bg' ? '/bg' : ''}${getProductPath(product)}`
    : undefined;
  const structuredData = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: title,
    sku: product.productNumber || undefined,
    image: images,
    description,
    brand: { '@type': 'Brand', name: 'Purla' },
    url,
  };

  return (
    <Head>
      <title>{metaTitle}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" key="og:title" content={metaTitle} />
      {description && <meta property="og:description" key="og:description" content={description} />}
      <meta property="og:image" key="og:image" content={images[0]} />
      {url && <link rel="canonical" href={url} />}
      {url && <meta property="og:url" content={url} />}
      <script type="application/ld+json">
        {JSON.stringify(structuredData).replace(/</g, '\\u003c')}
      </script>
    </Head>
  );
}
