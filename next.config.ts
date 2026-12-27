import type { NextConfig } from 'next';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;

const nextConfig: NextConfig = {
  i18n: {
    locales: ['en', 'bg'],
    defaultLocale: 'en',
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
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
