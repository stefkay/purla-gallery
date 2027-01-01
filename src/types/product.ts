import type { LocalizedString } from '@/types/locale';
import type { SanityImage } from '@/types/image';

export type CategorySummary = {
  _id: string;
  title?: LocalizedString | null;
  sortOrder?: number | null;
};

export type Category = CategorySummary & {
  slug?: { current?: string | null } | null;
  parent?: (CategorySummary & { hasParent: boolean }) | null;
};

export type Product = {
  _id: string;
  slug: { current: string };
  title: LocalizedString;
  description?: LocalizedString | null;
  metaTitle?: LocalizedString | null;
  metaDescription?: LocalizedString | null;
  images: SanityImage[];
  thumbnail?: SanityImage | null;
  /** Catalog amount in EUR, unrelated to the visitor locale. */
  priceEur?: number | null;
  productNumber?: string | null;
  availability?: 'in_stock' | 'preorder' | 'out_of_stock' | null;
  category?: Category | null;
  size?: string | null;
  materials?: string[] | null;
  tags?: string[] | null;
};

// Lightweight public presentation data: a link, or a card with a single selected photo.
export type PieceLink = Pick<Product, '_id' | 'slug' | 'title'>;
export type PieceCard = PieceLink &
  Pick<Product, 'category' | 'materials'> & {
    image: SanityImage;
  };

// A valid published document can still lack values (e.g. legacy content).
export type CmsImage = Omit<SanityImage, 'asset'> & {
  asset?: (Omit<SanityImage['asset'], '_ref'> & { _ref?: string | null }) | null;
};

export type CmsProduct = Omit<Product, 'slug' | 'title' | 'images' | 'thumbnail'> & {
  /** Compatibility projection of the old EUR amount only. */
  legacyPriceEur?: number | null;
  slug?: { current?: string | null } | null;
  title?: LocalizedString | null;
  images?: (CmsImage | null)[] | null;
  thumbnail?: CmsImage | null;
};
