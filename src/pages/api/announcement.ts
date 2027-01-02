import type { NextApiRequest, NextApiResponse } from 'next';
import { fetchAnnouncement } from '@/sanity/lib/announcement';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  try {
    return res.status(200).json((await fetchAnnouncement()) || null);
  } catch {
    return res.status(503).json(null);
  }
}
