import type { SanityImage } from '@/types/image';
import type { Locale, LocalizedString } from '@/types/locale';
import type { CmsImage, Product } from '@/types/product';
import { isUsableImage } from './catalog.ts';

export type HomepageSettings = {
  heroTitle?: LocalizedString | null;
  heroDescription?: LocalizedString | null;
  heroProductId?: string | null;
  heroImage?: CmsImage | null;
  featuredProductIds?: (string | null)[] | null;
};

export type HomepageProps = {
  heroProduct: Product | null;
  heroImage: SanityImage | null;
  featured: Product[];
  headline: string | null;
  description: string | null;
  hasProducts: boolean;
};

export function getHomepageProps(
  products: Product[],
  settings: HomepageSettings | null,
  locale: Locale
): HomepageProps {
  const productById = new Map(products.map((piece) => [piece._id, piece]));
  const requestedHero = settings?.heroProductId;
  const selectedHero = requestedHero ? productById.get(requestedHero) : undefined;
  // A custom photo may stand alone, but never keep a stale linked hero after unpublication.
  const customImage =
    (!requestedHero || selectedHero) && isUsableImage(settings?.heroImage)
      ? settings.heroImage
      : null;
  const heroProduct = selectedHero ?? (customImage ? null : (products[0] ?? null));
  const heroImage = customImage ?? heroProduct?.images[0] ?? null;

  const featured: Product[] = [];
  for (const id of new Set(settings?.featuredProductIds ?? [])) {
    const piece = id ? productById.get(id) : undefined;
    if (piece) featured.push(piece);
    if (featured.length === 3) break;
  }

  // Empty/missing settings retain the existing automatic selection.
  // Never create a link to a draft, deleted or incomplete product.
  const automaticFeatured =
    heroProduct && products.length === 1
      ? []
      : products.length > 3
        ? products.filter((piece) => piece._id !== heroProduct?._id).slice(0, 3)
        : products.slice(0, 3);

  return {
    heroProduct,
    heroImage,
    featured: featured.length ? featured : automaticFeatured,
    // These are optional UI-copy overrides, so use the same-language defaults
    // rather than displaying the other language when one translation is missing.
    headline: settings?.heroTitle?.[locale]?.trim() || null,
    description: settings?.heroDescription?.[locale]?.trim() || null,
    hasProducts: products.length > 0,
  };
}
