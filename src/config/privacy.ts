import { supportedLocales, type Locale } from '../types/locale.ts';

export type PrivacySection = { heading: string; paragraphs: string[] };
export type PrivacyNotice = {
  controllerName: string;
  contactEmail: string;
  updatedOn: string;
  sections: Record<Locale, PrivacySection[]>;
};

export const PRIVACY_PATH = '/privacy';

// Public, reviewed text only. Until the owner approves both languages and the
// actual controller details, keep the draft in docs/PRIVACY.md, not the app.
const approvedNotice: PrivacyNotice | null = null;

export function getPublishedPrivacyNotice(
  notice: PrivacyNotice | null = approvedNotice
): PrivacyNotice | null {
  if (
    !notice ||
    !notice.controllerName.trim() ||
    !/^[a-zA-Z0-9._+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(notice.contactEmail) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(notice.updatedOn)
  )
    return null;
  const date = new Date(`${notice.updatedOn}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== notice.updatedOn)
    return null;
  if (
    !supportedLocales.every(
      (locale) =>
        notice.sections[locale].length > 0 &&
        notice.sections[locale].every(
          ({ heading, paragraphs }) =>
            heading.trim() && paragraphs.length > 0 && paragraphs.every((text) => text.trim())
        )
    )
  )
    return null;
  return notice;
}
