/** Sanity image fields retained by the frontend projections. */
export type SanityImage = {
  _key?: string | null;
  alt?: string | null;
  altBg?: string | null;
  asset: {
    _type?: 'reference';
    _ref: string;
    url?: string | null;
    metadata?: {
      dimensions?: { width: number; height: number; aspectRatio: number } | null;
    } | null;
  };
  crop?: { top: number; bottom: number; left: number; right: number } | null;
  hotspot?: { x: number; y: number; width: number; height: number } | null;
};
