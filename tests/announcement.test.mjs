import assert from 'node:assert/strict';
import test from 'node:test';
import { getActiveAnnouncement, getNextAnnouncementChange } from '../src/utils/announcement.ts';

const startDate = '2027-01-02T10:00:00Z';
const endDate = '2027-01-02T12:00:00Z';
const start = Date.parse(startDate);
const end = Date.parse(endDate);
const active = {
  enabled: true,
  message: { en: 'New selection', bg: 'Нова селекция' },
  linkText: { en: 'Explore', bg: 'Разгледай' },
  linkUrl: '/gallery',
  startDate,
  endDate,
};

test('promotion uses one serialized instant for localized static content and hydration', () => {
  const snapshot = JSON.parse(JSON.stringify({ announcement: active, at: start }));
  assert.deepEqual(getActiveAnnouncement(snapshot.announcement, 'bg', snapshot.at), {
    message: 'Нова селекция',
    link: { href: '/gallery', text: 'Разгледай' },
  });
  assert.equal(
    getActiveAnnouncement(snapshot.announcement, 'en', snapshot.at).message,
    'New selection'
  );
  assert.equal(getActiveAnnouncement(active, 'en', start - 1), null);
  assert.equal(getActiveAnnouncement(active, 'en', end), null);
});

test('disabled, missing, invalid date ranges and blank copy never leave a visible banner', () => {
  for (const announcement of [
    null,
    { ...active, enabled: false },
    { ...active, message: { en: ' ', bg: null } },
    { ...active, startDate: 'invalid' },
    { ...active, startDate: endDate },
    { ...active, endDate: 'invalid' },
  ])
    assert.equal(getActiveAnnouncement(announcement, 'bg', start), null);
  assert.equal(
    getActiveAnnouncement({ ...active, startDate: null, endDate: null }, 'en', end).message,
    'New selection'
  );
});

test('unsafe links are omitted without hiding a legitimate promotion', () => {
  for (const url of [
    'javascript:alert(1)',
    '//example.com',
    '/\\example.com',
    '/a b',
    'data:text/html,test',
  ]) {
    assert.equal(getActiveAnnouncement({ ...active, linkUrl: url }, 'en', start).link, null);
  }
  assert.equal(
    getActiveAnnouncement({ ...active, linkUrl: 'https://example.com/gallery' }, 'en', start).link
      .href,
    'https://example.com/gallery'
  );
});

test('clock wakes only at valid future start/end dates', () => {
  assert.equal(getNextAnnouncementChange(active, start - 1), start);
  assert.equal(getNextAnnouncementChange(active, start), end);
  assert.equal(getNextAnnouncementChange(active, end), null);
  assert.equal(getNextAnnouncementChange({ ...active, enabled: false }, start - 1), null);
  assert.equal(getNextAnnouncementChange({ ...active, startDate: 'invalid' }, start - 1), null);
  assert.equal(
    getNextAnnouncementChange({ ...active, startDate: null, endDate: null }, start),
    null
  );
});
