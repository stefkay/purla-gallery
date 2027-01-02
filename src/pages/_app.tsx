import '@/styles/fonts.css';
import '@/styles/theme.css';
import '@/styles/components.css';
import '@/styles/globals.css';
import type { AnnouncementSnapshot } from '@/utils/announcement';
import type { AppProps } from 'next/app';
import Layout from '../components/Layout';
import { ThemeProvider } from '@/components/ThemeProvider';

export default function App({
  Component,
  pageProps,
}: AppProps<{ announcementSnapshot?: AnnouncementSnapshot | null }>) {
  return (
    <ThemeProvider>
      <Layout announcementSnapshot={pageProps.announcementSnapshot}>
        <Component {...pageProps} />
      </Layout>
    </ThemeProvider>
  );
}
