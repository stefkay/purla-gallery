import { BRAND } from '@/config/brand';
import PageSEO from '@/components/PageSEO';
import { urlFor } from '@/sanity/lib/imageUrl';
import type { Product } from '@/types/product';
import type { Locale } from '@/types/locale';
import { getProductPath, getProductTitle } from '@/utils/catalog';
import { getLocalizedUrl, getProductMetadata } from '@/utils/seo';
import { getImageAlt } from '@/utils/imageAlt';
import { useTranslation } from '@/utils/translation';

interface ProductSEOProps {
  product: Product;
  locale: Locale;
  siteOrigin: string | null;
}

export default function ProductSEO({ product, locale, siteOrigin }: ProductSEOProps) {
  const t = useTranslation();
  const title = getProductTitle(product, locale);
  const metadata = getProductMetadata(product, locale, BRAND.name, t.siteDescription);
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
    description: metadata.structuredDescription,
    brand: { '@type': 'Brand', name: BRAND.name },
    url: siteOrigin ? getLocalizedUrl(siteOrigin, path, locale) : undefined,
  };

  return (
    <PageSEO
      title={metadata.title}
      description={metadata.description}
      path={path}
      locale={locale}
      siteOrigin={siteOrigin}
      image={{
        url: urlFor(primaryImage).width(1200).url(),
        alt: getImageAlt(primaryImage, locale, title),
      }}
      structuredData={structuredData}
    />
  );
}
