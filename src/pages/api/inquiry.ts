import type { NextApiRequest, NextApiResponse } from 'next';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import { getInquiryConfig, parseInquiry, submitInquiry } from '@/server/inquiry';

export const config = {
  api: { bodyParser: { sizeLimit: '16kb' } },
  maxDuration: 30,
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ code: 'invalid' });
  }
  const settings = getInquiryConfig();
  if (!settings) return res.status(503).json({ code: 'unavailable' });
  // Compare to an administrator-configured origin, never an incoming Host header.
  if (req.headers.origin !== settings.origin) return res.status(403).json({ code: 'invalid' });
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return res.status(415).json({ code: 'invalid' });
  }
  const input = parseInquiry(req.body);
  if (!input) return res.status(400).json({ code: 'invalid' });
  const result = await submitInquiry(input, settings, fetchGalleryProducts);
  const status = { sent: 200, challenge: 403, missingProduct: 404, unavailable: 503 }[result];
  return res.status(status).json({ code: result });
}
