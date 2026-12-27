import type { LocalizedNumber, LocalizedString } from '@/types/locale';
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
  price?: LocalizedNumber | null;
  productNumber?: string | null;
  availability?: 'in_stock' | 'preorder' | 'out_of_stock' | null;
  category?: Category | null;
  size?: string | null;
  materials?: string[] | null;
  tags?: string[] | null;
};

// A valid published document can still lack values (e.g. legacy content).
export type CmsImage = Omit<SanityImage, 'asset'> & {
  asset?: (Omit<SanityImage['asset'], '_ref'> & { _ref?: string | null }) | null;
};

export type CmsProduct = Omit<Product, 'slug' | 'title' | 'images' | 'thumbnail'> & {
  slug?: { current?: string | null } | null;
  title?: LocalizedString | null;
  images?: (CmsImage | null)[] | null;
  thumbnail?: CmsImage | null;
};
