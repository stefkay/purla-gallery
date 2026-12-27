import { createImageUrlBuilder } from '@sanity/image-url';
import { sanityClient } from './client';
import { SanityImage } from '@/types/image';

const builder = createImageUrlBuilder(sanityClient);

export function urlFor(source: SanityImage) {
  return builder.image({
    ...source,
    crop: source.crop ?? undefined,
    hotspot: source.hotspot ?? undefined,
  });
}
