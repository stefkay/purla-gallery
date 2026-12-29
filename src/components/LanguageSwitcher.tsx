import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from '@/utils/translation';
import { supportedLocales, Locale } from '@/types/locale';
import { useHydrated } from '@/hooks/useHydrated';

export default function LanguageSwitcher() {
  const { asPath, pathname, locale: currentLocale } = useRouter();
  const hydrated = useHydrated();
  // Preserve category query parameters when switching languages, without
  // a different language link on the first render of static gallery HTML.
  const href = pathname === '/gallery' && !hydrated ? '/gallery' : asPath;

  const t = useTranslation();
  return (
    <div className="flex items-center gap-3" aria-label={t.language}>
      {supportedLocales.map((locale: Locale) => (
        <Link
          key={locale}
          href={href}
          locale={locale}
          lang={locale}
          hrefLang={locale}
          className={`language-link ${
            currentLocale === locale ? 'text-text' : 'text-text-secondary hover:text-text'
          }`}
          aria-current={currentLocale === locale ? 'page' : undefined}
        >
          {locale.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
