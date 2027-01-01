// The locale controls presentation, not the underlying EUR catalog amount.
export function formatCatalogPrice(
  amount: number | null | undefined,
  locale: string
): string | null {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) return null;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
  }).format(amount === 0 ? 0 : amount);
}
