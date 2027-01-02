import type { NextApiRequest, NextApiResponse } from 'next';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import { GALLERY_REVALIDATE_SECONDS, getProductPath } from '@/utils/catalog';
import { getIndexableOrigin, getSitemapXml } from '@/utils/seo';
import { getPublishedPrivacyNotice, PRIVACY_PATH } from '@/config/privacy';
import { getPublishedTermsNotice, TERMS_PATH } from '@/config/terms';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }

  const origin = getIndexableOrigin();
  if (!origin) return res.status(404).end();

  try {
    const products = await fetchGalleryProducts();
    const xml = getSitemapXml(origin, [
      '/',
      '/gallery',
      '/contact',
      ...(getPublishedPrivacyNotice() ? [PRIVACY_PATH] : []),
      ...(getPublishedTermsNotice() ? [TERMS_PATH] : []),
      ...products.map(getProductPath),
    ]);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${GALLERY_REVALIDATE_SECONDS}`);
    return res.status(200).send(xml);
  } catch {
    // An unavailable CMS must not produce a successful but incomplete sitemap.
    res.setHeader('Retry-After', String(GALLERY_REVALIDATE_SECONDS));
    return res.status(503).end();
  }
}
