import type { SanityImage } from '@/types/image';
import type { Locale } from '@/types/locale';

// The original alt field remains the English/legacy value. Older records
// still describe their image in both locales until their BG alt is added.
export function getImageAlt(
  image: Pick<SanityImage, 'alt' | 'altBg'>,
  locale: Locale,
  fallback = ''
) {
  const preferred = locale === 'bg' ? image.altBg : image.alt;
  return preferred?.trim() || image.alt?.trim() || fallback || image.altBg?.trim() || '';
}
