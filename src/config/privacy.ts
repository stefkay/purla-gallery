import { hasCompleteLegalContent, type LegalContent } from './legal.ts';

export type PrivacyNotice = LegalContent & { controllerName: string };
export const PRIVACY_PATH = '/privacy';

// Public, reviewed text only. Until the owner approves both languages and the
// actual controller details, keep the draft in docs/PRIVACY.md, not the app.
const approvedNotice: PrivacyNotice | null = null;

export function getPublishedPrivacyNotice(
  notice: PrivacyNotice | null = approvedNotice
): PrivacyNotice | null {
  return notice && hasCompleteLegalContent(notice.controllerName, notice) ? notice : null;
}
