import type { GetStaticProps } from 'next';
import { getPublishedTermsNotice, TERMS_PATH } from '@/config/terms';
import LegalPage from '@/components/LegalPage';
import { getLegalPageProps, type LegalPageProps } from '@/utils/legal';
import { useTranslation } from '@/utils/translation';

export const getStaticProps: GetStaticProps<LegalPageProps> = async ({ locale }) => {
  const notice = getPublishedTermsNotice();
  if (!notice) return { notFound: true };
  return { props: getLegalPageProps(notice, notice.operatorName, locale) };
};

export default function Terms(props: LegalPageProps) {
  const t = useTranslation();
  return (
    <LegalPage
      {...props}
      title={t.termsTitle}
      description={t.termsDescription}
      path={TERMS_PATH}
      responsibleLabel={t.termsProvider}
      contactLabel={t.termsContact}
    />
  );
}
