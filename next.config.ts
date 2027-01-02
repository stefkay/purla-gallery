import type { NextConfig } from 'next';
import { getIndexableOrigin } from './src/utils/seo.ts';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  i18n: {
    locales: ['en', 'bg'],
    defaultLocale: 'en',
    localeDetection: false,
  },
  images: {
    remotePatterns:
      projectId && dataset
        ? [
            {
              protocol: 'https',
              hostname: 'cdn.sanity.io',
              pathname: `/images/${projectId}/${dataset}/**`,
            },
          ]
        : [],
  },
  async rewrites() {
    return [
      { source: '/en/sitemap.xml', destination: '/api/sitemap', locale: false },
      { source: '/en/robots.txt', destination: '/api/robots', locale: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/fonts/v1/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Content-Security-Policy',
            // Start with non-script directives so static pages and Turnstile
            // keep working. Review a full resource policy separately.
            value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
          },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(!getIndexableOrigin() ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
        ],
      },
    ];
  },
};

export default nextConfig;
