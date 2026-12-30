import Head from 'next/head';
import { useTranslation } from '@/utils/translation';
import { ReactNode } from 'react';
import AppHeader from '@/components/AppHeader';
import AppFooter from '@/components/AppFooter';

type LayoutProps = {
  children: ReactNode;
};

export default function Layout({ children }: LayoutProps) {
  const t = useTranslation();
  return (
    <div className="flex flex-col min-h-screen">
      <Head>
        <title>{`Purla — ${t.gallery}`}</title>
        <meta property="og:title" key="og:title" content={t.siteTitle} />
        <meta property="og:description" key="og:description" content={t.siteDescription} />
      </Head>
      <AppHeader className="flex-shrink-0" />
      <main id="main-content" tabIndex={-1} className="flex-grow">{children}</main>
      <AppFooter className="flex-shrink-0 mt-auto" />
    </div>
  );
}
