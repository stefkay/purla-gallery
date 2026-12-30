import type { NextConfig } from 'next';
import { getIndexableOrigin } from './src/utils/seo';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;

const nextConfig: NextConfig = {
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
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          ...(!getIndexableOrigin() ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
        ],
      },
    ];
  },
};

export default nextConfig;
