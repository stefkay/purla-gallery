import type { Announcement, AnnouncementSnapshot } from '@/utils/announcement';
import { sanityClient } from './client';

export function fetchAnnouncement() {
  return sanityClient.fetch<Announcement | null>(
    '*[_type == "siteSettings" && _id == "siteSettings"][0].announcement{enabled,message{en,bg},linkText{en,bg},linkUrl,startDate,endDate}'
  );
}

export async function fetchAnnouncementSnapshot(): Promise<AnnouncementSnapshot | null> {
  try {
    return { announcement: (await fetchAnnouncement()) ?? null, at: Date.now() };
  } catch {
    // An optional promotion must not prevent the gallery from regenerating.
    // The browser can retry the existing public endpoint after hydration.
    return null;
  }
}
