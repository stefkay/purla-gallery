import type { GetStaticProps } from 'next';
import { useRouter } from 'next/router';
import { BRAND } from '@/config/brand';
import { getPublishedPrivacyNotice, PRIVACY_PATH, type PrivacySection } from '@/config/privacy';
import PageSEO from '@/components/PageSEO';
import { getLocale } from '@/types/locale';
import { getIndexableOrigin } from '@/utils/seo';
import { useTranslation } from '@/utils/translation';

type PrivacyProps = {
  controllerName: string;
  contactEmail: string;
  updatedOn: string;
  updatedLabel: string;
  sections: PrivacySection[];
  siteOrigin: string | null;
};

export const getStaticProps: GetStaticProps<PrivacyProps> = async ({ locale }) => {
  const notice = getPublishedPrivacyNotice();
  if (!notice) return { notFound: true };

  const language = getLocale(locale);
  const updatedLabel = new Intl.DateTimeFormat(language, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${notice.updatedOn}T00:00:00Z`));
  return {
    props: {
      controllerName: notice.controllerName,
      contactEmail: notice.contactEmail,
      updatedOn: notice.updatedOn,
      updatedLabel,
      sections: notice.sections[language],
      siteOrigin: getIndexableOrigin(),
    },
  };
};

export default function Privacy({
  controllerName,
  contactEmail,
  updatedOn,
  updatedLabel,
  sections,
  siteOrigin,
}: PrivacyProps) {
  const t = useTranslation();
  const locale = getLocale(useRouter().locale);
  return (
    <>
      <PageSEO
        title={`${t.privacyTitle} | ${BRAND.name}`}
        description={t.privacyDescription}
        path={PRIVACY_PATH}
        locale={locale}
        siteOrigin={siteOrigin}
      />
      <article className="mx-auto max-w-3xl px-[var(--page-gutter)] py-12 lg:py-24">
        <h1 className="section-title">{t.privacyTitle}</h1>
        <p className="mt-4 text-sm text-text-secondary">
          {t.privacyUpdated}: <time dateTime={updatedOn}>{updatedLabel}</time>
        </p>
        <dl className="mt-8 space-y-2 border-y border-border py-5 text-sm">
          <div className="flex flex-wrap gap-x-2">
            <dt className="text-text-secondary">{t.privacyController}:</dt>
            <dd className="min-w-0 break-words">{controllerName}</dd>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <dt className="text-text-secondary">{t.privacyContact}:</dt>
            <dd className="min-w-0 break-all">
              <a
                href={`mailto:${contactEmail}`}
                className="underline underline-offset-4 focus-visible:outline"
              >
                {contactEmail}
              </a>
            </dd>
          </div>
        </dl>
        <div className="mt-10 space-y-8">
          {sections.map(({ heading, paragraphs }, index) => (
            <section key={heading} aria-labelledby={`privacy-section-${index}`}>
              <h2 id={`privacy-section-${index}`} className="break-words font-heading text-2xl">
                {heading}
              </h2>
              {paragraphs.map((paragraph, paragraphIndex) => (
                <p
                  key={paragraphIndex}
                  className="mt-3 whitespace-pre-line break-words leading-relaxed text-text-secondary"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
