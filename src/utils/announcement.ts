import { getLocalizedText, type Locale, type LocalizedString } from '../types/locale.ts';

export type Announcement = {
  enabled?: boolean | null;
  message?: LocalizedString | null;
  linkText?: LocalizedString | null;
  linkUrl?: string | null;
  startDate?: string | null;
  endDate?: string | null;
};

export type AnnouncementSnapshot = { announcement: Announcement | null; at: number };

function timeRange(announcement: Announcement) {
  return {
    start: announcement.startDate ? Date.parse(announcement.startDate) : -Infinity,
    end: announcement.endDate ? Date.parse(announcement.endDate) : Infinity,
  };
}

export function getActiveAnnouncement(
  announcement: Announcement | null | undefined,
  locale: Locale,
  now: number
) {
  if (!announcement?.enabled) return null;
  const message = getLocalizedText(announcement.message, locale);
  const { start, end } = timeRange(announcement);
  if (!message || !(start <= now && now < end)) return null;

  const url = announcement.linkUrl?.trim();
  const linkText = getLocalizedText(announcement.linkText, locale);
  const safeUrl =
    url && (/^https?:\/\//i.test(url) || /^\/(?!\/|\\)/.test(url)) && !/[\\\u0000-\u0020]/.test(url)
      ? url
      : null;
  return { message, link: safeUrl && linkText ? { href: safeUrl, text: linkText } : null };
}

// Schedule only actual transitions; do not re-render the header every second.
export function getNextAnnouncementChange(
  announcement: Announcement | null | undefined,
  now: number
) {
  if (!announcement?.enabled) return null;
  const { start, end } = timeRange(announcement);
  if (!(start < end)) return null;
  if (Number.isFinite(start) && now < start) return start;
  if (Number.isFinite(end) && now < end) return end;
  return null;
}
