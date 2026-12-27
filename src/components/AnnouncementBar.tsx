import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { getLocale, getLocalizedText, type LocalizedString } from '@/types/locale';

type Announcement = {
  enabled?: boolean;
  message?: LocalizedString | null;
  linkText?: LocalizedString | null;
  linkUrl?: string;
  startDate?: string;
  endDate?: string;
};

export default function AnnouncementBar() {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [now, setNow] = useState(0);
  const { locale } = useRouter();
  useEffect(() => {
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const response = await fetch('/api/announcement', {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (response.ok) {
          setAnnouncement(await response.json());
          setNow(Date.now());
        }
      } catch {
        /* Keep the optional banner hidden on initial network failure. */
      }
    };
    void refresh();
    const polling = window.setInterval(() => void refresh(), 60000);
    const clock = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      controller.abort();
      clearInterval(polling);
      clearInterval(clock);
    };
  }, []);
  const language = getLocale(locale);
  const message = getLocalizedText(announcement?.message, language);
  if (!announcement?.enabled || !message || !now) return null;
  const start = announcement.startDate ? Date.parse(announcement.startDate) : -Infinity;
  const end = announcement.endDate ? Date.parse(announcement.endDate) : Infinity;
  if (Number.isNaN(start) || Number.isNaN(end) || now < start || now >= end) return null;
  const url = announcement.linkUrl?.trim();
  const safeUrl =
    url && (/^https?:\/\//i.test(url) || /^\/(?!\/|\\)/.test(url)) && !/[\\\u0000-\u0020]/.test(url)
      ? url
      : null;
  const linkText = getLocalizedText(announcement.linkText, language);
  return (
    <aside className="announcement-bar">
      {message}
      {safeUrl && linkText && (
        <a href={safeUrl} className="announcement-link">
          {linkText}
        </a>
      )}
    </aside>
  );
}
