import type { GetStaticProps } from 'next';
import { getPublishedPrivacyNotice, PRIVACY_PATH } from '@/config/privacy';
import LegalPage from '@/components/LegalPage';
import { getLegalPageProps, type LegalPageProps } from '@/utils/legal';
import { useTranslation } from '@/utils/translation';

export const getStaticProps: GetStaticProps<LegalPageProps> = async ({ locale }) => {
  const notice = getPublishedPrivacyNotice();
  if (!notice) return { notFound: true };
  return { props: getLegalPageProps(notice, notice.controllerName, locale) };
};

export default function Privacy(props: LegalPageProps) {
  const t = useTranslation();
  return (
    <LegalPage
      {...props}
      title={t.privacyTitle}
      description={t.privacyDescription}
      path={PRIVACY_PATH}
      responsibleLabel={t.privacyController}
      contactLabel={t.privacyContact}
    />
  );
}
