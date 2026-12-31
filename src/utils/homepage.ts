import type { SanityImage } from '@/types/image';
import type { Locale, LocalizedString } from '@/types/locale';
import type { CmsImage, PieceCard, PieceLink, Product } from '@/types/product';
import { getGalleryDiscovery, isUsableImage, toPieceCard, toPieceLink } from './catalog.ts';

export type HomepageSettings = {
  heroTitle?: LocalizedString | null;
  heroDescription?: LocalizedString | null;
  heroProductId?: string | null;
  heroImage?: CmsImage | null;
  featuredProductIds?: (string | null)[] | null;
  story?: {
    title?: LocalizedString | null;
    text?: LocalizedString | null;
    image?: CmsImage | null;
  } | null;
};

export type HomepageProps = {
  heroProduct: PieceLink | null;
  heroImage: SanityImage | null;
  featured: PieceCard[];
  discovery: ReturnType<typeof getGalleryDiscovery>;
  headline: string | null;
  description: string | null;
  hasProducts: boolean;
  story: {
    title: string | null;
    paragraphs: string[];
    image: SanityImage | null;
  } | null;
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

  const story = settings?.story;
  const storyText = story?.text?.[locale]?.trim();

  return {
    heroProduct: heroProduct ? toPieceLink(heroProduct) : null,
    heroImage,
    featured: (featured.length ? featured : automaticFeatured).map((piece) =>
      toPieceCard(piece, piece._id === heroProduct?._id ? piece.images[1] : undefined)
    ),
    discovery: getGalleryDiscovery(products, locale),
    // These are optional UI-copy overrides, so use the same-language defaults
    // rather than displaying the other language when one translation is missing.
    headline: settings?.heroTitle?.[locale]?.trim() || null,
    description: settings?.heroDescription?.[locale]?.trim() || null,
    hasProducts: products.length > 0,
    // Optional story content never borrows copy from another locale or
    // displays an empty section for a title or photo alone.
    story: storyText
      ? {
          title: story?.title?.[locale]?.trim() || null,
          paragraphs: storyText
            .replace(/\r\n?/g, '\n')
            .split(/\n\s*\n/)
            .map((text) => text.trim())
            .filter(Boolean),
          image: isUsableImage(story?.image) ? story.image : null,
        }
      : null,
  };
}
