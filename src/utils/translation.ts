import { withBrandName } from '@/config/brand';
import { getLocale } from '@/types/locale';
import en from '@/../public/locales/en/common.json';
import bg from '@/../public/locales/bg/common.json';
import { useRouter } from 'next/router';

const translations = { en: withBrandName(en), bg: withBrandName(bg) };

export function useTranslation() {
  return translations[getLocale(useRouter().locale)];
}
