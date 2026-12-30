import { BRAND } from '@/config/brand';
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
      <p className="text-xs tracking-[0.08em]">{t.portfolioCredit}</p>
    </footer>
  );
}
