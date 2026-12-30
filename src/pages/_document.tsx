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

          {/* Google Fonts or custom styles */}
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link
            href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=DM+Sans:wght@400;500;600&display=swap"
            rel="stylesheet"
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
