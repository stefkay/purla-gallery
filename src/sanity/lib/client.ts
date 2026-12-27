import { createClient } from '@sanity/client';

import { apiVersion, dataset, projectId } from '../env';

export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion,
  perspective: 'published',
  useCdn: false, // Next.js ISR caches rendered pages; regeneration needs fresh content.
});
