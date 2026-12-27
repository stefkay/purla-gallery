import type { CmsProduct } from '@/types/product';
import { eligibleProducts } from '@/utils/catalog';
import { sanityClient } from './client';
import { productsQuery } from './queries';

export async function fetchGalleryProducts() {
  // Let an upstream error propagate. ISR should keep the last good page rather
  // than cache an erroneous empty catalog or a false 404.
  return eligibleProducts(await sanityClient.fetch<CmsProduct[]>(productsQuery));
}
