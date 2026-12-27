import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from '@/utils/translation';
import { supportedLocales, Locale } from '@/types/locale';

export default function LanguageSwitcher() {
  const { asPath, locale: currentLocale } = useRouter();

  const t = useTranslation();
  return (
    <div className="flex items-center gap-3" aria-label={t.language}>
      {supportedLocales.map((locale: Locale) => (
        <Link
          key={locale}
          href={asPath}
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
