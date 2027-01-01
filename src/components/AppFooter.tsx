import { BRAND } from '@/config/brand';
import { getPublishedPrivacyNotice, PRIVACY_PATH } from '@/config/privacy';
import Link from 'next/link';
import { useTranslation } from '@/utils/translation';

type AppFooterProps = {
  className?: string;
};

export default function AppFooter({ className = '' }: AppFooterProps) {
  const t = useTranslation();
  return (
    <footer className={`site-footer ${className}`}>
      <p className="text-xs tracking-[0.08em] sm:mb-0">
        © {new Date().getFullYear()} {BRAND.name} Gallery. {t.rightsReserved}
      </p>
      {getPublishedPrivacyNotice() && (
        <Link href={PRIVACY_PATH} className="section-link inline-flex min-h-11 items-center">
          {t.privacyTitle}
        </Link>
      )}
      <p className="text-xs tracking-[0.08em]">{t.portfolioCredit}</p>
    </footer>
  );
}
