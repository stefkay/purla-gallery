import { supportedLocales, type Locale } from '../types/locale.ts';

export type LegalSection = { heading: string; paragraphs: string[] };
export type LegalContent = {
  contactEmail: string;
  updatedOn: string;
  sections: Record<Locale, LegalSection[]>;
};

// Structural validation is not approval of the legal text.
export function hasCompleteLegalContent(name: string, notice: LegalContent): boolean {
  if (
    !name.trim() ||
    !/^[a-zA-Z0-9._+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(notice.contactEmail) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(notice.updatedOn)
  )
    return false;
  const date = new Date(`${notice.updatedOn}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== notice.updatedOn)
    return false;
  return supportedLocales.every(
    (locale) =>
      notice.sections[locale].length > 0 &&
      notice.sections[locale].every(
        ({ heading, paragraphs }) =>
          heading.trim() && paragraphs.length > 0 && paragraphs.every((text) => text.trim())
      )
  );
}
