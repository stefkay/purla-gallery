import type { Locale } from '../types/locale';

// Only the explicitly configured public production origin is eligible for indexing.
// Never infer a canonical URL from the request host or a preview deployment URL.
export function getIndexableOrigin(env: NodeJS.ProcessEnv = process.env): string | null {
  if (env.NODE_ENV !== 'production' || env.VERCEL_ENV !== 'production') return null;
  const value = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!value || !/^https:\/\/[^/\\?#]+\/?$/.test(value)) return null;

  try {
    const url = new URL(value);
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.port ||
      !url.hostname.includes('.') ||
      url.hostname.endsWith('.localhost')
    ) {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

// Paths are the existing, query-free application routes (product slugs are encoded).
export function getLocalizedUrl(origin: string, path: string, locale: Locale): string {
  return `${origin}${locale === 'bg' ? '/bg' + (path === '/' ? '' : path) : path}`;
}

export function getAlternateUrls(origin: string, path: string) {
  const en = getLocalizedUrl(origin, path, 'en');
  const bg = getLocalizedUrl(origin, path, 'bg');
  return { en, bg, 'x-default': en };
}

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function getSitemapXml(origin: string, paths: string[]) {
  const urls = [...new Set(paths)].flatMap((path) =>
    [getLocalizedUrl(origin, path, 'en'), getLocalizedUrl(origin, path, 'bg')].map(
      (url) => `  <url><loc>${escapeXml(url)}</loc></url>`
    )
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export function getRobotsText(origin: string | null) {
  return `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`;
}
