export const supportedLocales = ['en', 'bg'] as const;
export type Locale = (typeof supportedLocales)[number];

export type LocalizedString = Partial<Record<Locale, string | null>>;
export type LocalizedNumber = Partial<Record<Locale, number | null>>;

export function getLocale(value: string | undefined): Locale {
  return value === 'bg' ? 'bg' : 'en';
}

export function getLocalizedText(value: LocalizedString | null | undefined, locale: Locale) {
  const preferred = value?.[locale]?.trim();
  const fallback = value?.[locale === 'bg' ? 'en' : 'bg']?.trim();
  return preferred || fallback || undefined;
}
