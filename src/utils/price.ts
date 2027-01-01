import type { Locale } from '@/types/locale';

// The locale controls presentation, not the underlying EUR catalog amount.
export function formatCatalogPrice(
  amount: number | null | undefined,
  locale: Locale
): string | null {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) return null;

  return new Intl.NumberFormat(locale === 'bg' ? 'bg-BG' : 'en-US', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount === 0 ? 0 : amount);
}
