import type { NextApiRequest, NextApiResponse } from 'next';
import { getIndexableOrigin, getRobotsText } from '@/utils/seo';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.status(200).send(getRobotsText(getIndexableOrigin()));
}
