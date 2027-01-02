import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { getLocale } from '@/types/locale';
import {
  getActiveAnnouncement,
  getNextAnnouncementChange,
  type AnnouncementSnapshot,
} from '@/utils/announcement';

const REFRESH_INTERVAL = 60000;

export default function AnnouncementBar({
  initialSnapshot,
}: {
  initialSnapshot?: AnnouncementSnapshot | null;
}) {
  const [refreshed, setRefreshed] = useState<AnnouncementSnapshot | null>(null);
  const [clock, setClock] = useState<number | null>(null);
  const { locale } = useRouter();
  const initialAt = initialSnapshot?.at;
  const snapshot = refreshed && refreshed.at >= (initialAt ?? 0) ? refreshed : initialSnapshot;
  // The initial render (including hydration) uses the time captured with the
  // static page, not the browser's clock. Subsequent updates use real time.
  const now = Math.max(snapshot?.at ?? 0, clock ?? 0);
  const announcement = snapshot?.announcement;
  const nextChange = getNextAnnouncementChange(announcement, now);

  useEffect(() => {
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const response = await fetch('/api/announcement', {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (response.ok) {
          const announcement = await response.json();
          if (!controller.signal.aborted) {
            const at = Date.now();
            setRefreshed({ announcement, at });
            setClock(at);
          }
        }
      } catch {
        // Keep the last known data on a temporary network failure.
      }
    };
    if (initialAt === undefined || Date.now() - initialAt >= REFRESH_INTERVAL) void refresh();
    const polling = window.setInterval(() => void refresh(), REFRESH_INTERVAL);
    const clockSync = window.setTimeout(() => setClock(Date.now()), 0);
    return () => {
      controller.abort();
      window.clearInterval(polling);
      window.clearTimeout(clockSync);
    };
  }, [initialAt]);

  useEffect(() => {
    if (nextChange === null) return;
    // The maximum timeout is roughly 24.8 days. Polling still refreshes data
    // and time for promotions scheduled further ahead.
    const timeout = window.setTimeout(
      () => setClock(Date.now()),
      Math.min(2147483647, Math.max(0, nextChange - Date.now()))
    );
    return () => window.clearTimeout(timeout);
  }, [nextChange]);

  const active = getActiveAnnouncement(announcement, getLocale(locale), now);
  if (!active) return null;

  return (
    <aside className="announcement-bar">
      {active.message}
      {active.link && (
        <a href={active.link.href} className="announcement-link">
          {active.link.text}
        </a>
      )}
    </aside>
  );
}
