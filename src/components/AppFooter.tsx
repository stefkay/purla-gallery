import { BRAND } from '@/config/brand';
import { getPublishedPrivacyNotice, PRIVACY_PATH } from '@/config/privacy';
import { getPublishedTermsNotice, TERMS_PATH } from '@/config/terms';
import Link from 'next/link';
import { useTranslation } from '@/utils/translation';

type AppFooterProps = {
  className?: string;
};

export default function AppFooter({ className = '' }: AppFooterProps) {
  const t = useTranslation();
  const privacyPublished = Boolean(getPublishedPrivacyNotice());
  const termsPublished = Boolean(getPublishedTermsNotice());
  return (
    <footer className={`site-footer ${className}`}>
      <p className="text-xs tracking-[0.08em] sm:mb-0">
        © {new Date().getFullYear()} {BRAND.name} Gallery. {t.rightsReserved}
      </p>
      {(privacyPublished || termsPublished) && (
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {privacyPublished && (
            <Link href={PRIVACY_PATH} className="section-link inline-flex min-h-11 items-center">
              {t.privacyTitle}
            </Link>
          )}
          {termsPublished && (
            <Link href={TERMS_PATH} className="section-link inline-flex min-h-11 items-center">
              {t.termsTitle}
            </Link>
          )}
        </div>
      )}
      <p className="text-xs tracking-[0.08em]">{t.portfolioCredit}</p>
    </footer>
  );
}
