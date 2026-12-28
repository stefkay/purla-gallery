import type { HomepageSettings } from '@/utils/homepage';
import { sanityClient } from './client';
import { homepageSettingsQuery } from './queries';

export function fetchHomepageSettings() {
  // A missing/unpublished document is normal; a failed fetch is an ISR error.
  return sanityClient.fetch<HomepageSettings | null>(homepageSettingsQuery);
}
