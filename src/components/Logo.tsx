import { BRAND } from '@/config/brand';
import Image from 'next/image';
import useTheme from '@/hooks/useTheme';

export default function Logo() {
  const { theme } = useTheme();

  return (
    <Image
      src={theme === 'light' ? BRAND.logo.light : BRAND.logo.dark}
      alt={BRAND.name}
      width={60}
      height={60}
    />
  );
}
