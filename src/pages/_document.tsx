import { BRAND } from '@/config/brand';
import Document, { Html, Head, Main, NextScript } from 'next/document';

class MyDocument extends Document {
  render() {
    return (
      <Html lang={this.props.locale || 'en'} className="theme-light">
        <Head>
          {/* Meta tags */}
          <meta charSet="UTF-8" />
          {/* Favicon */}
          <link rel="icon" href={BRAND.favicon} />

          {/* Local, versioned font files; only the initial regular faces are preloaded. */}
          <link
            rel="preload"
            href="/fonts/v1/dm-sans.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
          <link
            rel="preload"
            href={
              this.props.locale === 'bg'
                ? '/fonts/v1/cormorant-garamond-cyrillic.woff2'
                : '/fonts/v1/cormorant-garamond-latin.woff2'
            }
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
