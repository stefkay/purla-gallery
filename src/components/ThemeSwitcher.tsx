'use client';
import { SunIcon, MoonIcon } from '@heroicons/react/24/solid';
import useTheme from '@/hooks/useTheme';
import { useTranslation } from '@/utils/translation';

export default function ThemeSwitcher() {
  const t = useTranslation();
  const { theme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      className="theme-toggle"
      aria-label={theme === 'light' ? t.switchToDark : t.switchToLight}
    >
      {theme === 'light' ? (
        <MoonIcon className="w-5 h-5 text-text transition-colors" />
      ) : (
        <SunIcon className="w-5 h-5 text-text transition-colors" />
      )}
    </button>
  );
}
