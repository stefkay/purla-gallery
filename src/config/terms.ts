import { hasCompleteLegalContent, type LegalContent } from './legal.ts';

export type TermsNotice = LegalContent & { operatorName: string };
export const TERMS_PATH = '/terms';

// Approve the actual operator details and both languages before publication.
// The draft in docs/TERMS.md is not bundled into the application.
const approvedTerms: TermsNotice | null = null;

export function getPublishedTermsNotice(
  notice: TermsNotice | null = approvedTerms
): TermsNotice | null {
  return notice && hasCompleteLegalContent(notice.operatorName, notice) ? notice : null;
}
