import { BRAND } from '@/config/brand';
import PageSEO from '@/components/PageSEO';
import { urlFor } from '@/sanity/lib/imageUrl';
import type { Product } from '@/types/product';
import { getLocalizedText, type Locale } from '@/types/locale';
import { getProductPath, getProductTitle } from '@/utils/catalog';
import { getLocalizedUrl } from '@/utils/seo';
import { useTranslation } from '@/utils/translation';

interface ProductSEOProps {
  product: Product;
  locale: Locale;
  siteOrigin: string | null;
}

export default function ProductSEO({ product, locale, siteOrigin }: ProductSEOProps) {
  const t = useTranslation();
  const title = getProductTitle(product, locale);
  const metaTitle = getLocalizedText(product.metaTitle, locale) ?? `${title} | ${BRAND.name}`;
  const description =
    getLocalizedText(product.metaDescription, locale) ??
    getLocalizedText(product.description, locale) ??
    `${title} — ${t.siteDescription}`;
  const path = getProductPath(product);
  const primaryImage = product.thumbnail ?? product.images[0];
  const images = [
    ...(product.thumbnail ? [urlFor(product.thumbnail).url()] : []),
    ...product.images.map((image) => urlFor(image).url()),
  ];
  const structuredData = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: title,
    sku: product.productNumber || undefined,
    image: [...new Set(images)],
    description,
    brand: { '@type': 'Brand', name: BRAND.name },
    url: siteOrigin ? getLocalizedUrl(siteOrigin, path, locale) : undefined,
  };

  return (
    <PageSEO
      title={metaTitle}
      description={description}
      path={path}
      locale={locale}
      siteOrigin={siteOrigin}
      image={{ url: urlFor(primaryImage).width(1200).url(), alt: primaryImage.alt || title }}
      structuredData={structuredData}
    />
  );
}
