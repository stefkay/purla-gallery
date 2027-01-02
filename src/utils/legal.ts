import type { AnnouncementSnapshot } from '@/utils/announcement';
import type { LegalContent, LegalSection } from '@/config/legal';
import { getLocale } from '@/types/locale';
import { getIndexableOrigin } from '@/utils/seo';

export type LegalPageProps = {
  responsibleName: string;
  contactEmail: string;
  updatedOn: string;
  updatedLabel: string;
  sections: LegalSection[];
  siteOrigin: string | null;
  announcementSnapshot?: AnnouncementSnapshot | null;
};

export function getLegalPageProps(
  notice: LegalContent,
  responsibleName: string,
  locale: string | undefined
): LegalPageProps {
  const language = getLocale(locale);
  const updatedLabel = new Intl.DateTimeFormat(language, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${notice.updatedOn}T00:00:00Z`));
  return {
    responsibleName,
    contactEmail: notice.contactEmail,
    updatedOn: notice.updatedOn,
    updatedLabel,
    sections: notice.sections[language],
    siteOrigin: getIndexableOrigin(),
  };
}
