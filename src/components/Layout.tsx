import Head from 'next/head';
import { useTranslation } from '@/utils/translation';
import type { AnnouncementSnapshot } from '@/utils/announcement';
import { ReactNode } from 'react';
import AppHeader from '@/components/AppHeader';
import AppFooter from '@/components/AppFooter';

type LayoutProps = {
  children: ReactNode;
  announcementSnapshot?: AnnouncementSnapshot | null;
};

export default function Layout({ children, announcementSnapshot }: LayoutProps) {
  const t = useTranslation();
  return (
    <div className="flex flex-col min-h-screen">
      <Head>
        <title>{t.siteTitle}</title>
        <meta name="robots" key="robots" content="noindex, nofollow" />
      </Head>
      <AppHeader className="flex-shrink-0" announcementSnapshot={announcementSnapshot} />
      <main id="main-content" tabIndex={-1} className="flex-grow">
        {children}
      </main>
      <AppFooter className="flex-shrink-0 mt-auto" />
    </div>
  );
}
