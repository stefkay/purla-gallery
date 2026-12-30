import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getIndexableOrigin,
  getLocalizedUrl,
  getAlternateUrls,
  getSitemapXml,
  getRobotsText,
} from '../src/utils/seo.ts';
import { eligibleProducts, getProductPath } from '../src/utils/catalog.ts';

const production = {
  NODE_ENV: 'production',
  VERCEL_ENV: 'production',
  NEXT_PUBLIC_SITE_URL: 'https://purla.example/',
};

test('only an explicitly configured HTTPS production origin enables indexing', () => {
  assert.equal(getIndexableOrigin(production), 'https://purla.example');
  for (const [key, value] of [
    ['VERCEL_ENV', 'preview'],
    ['VERCEL_ENV', 'development'],
    ['VERCEL_ENV', undefined],
    ['NODE_ENV', 'development'],
    ['NEXT_PUBLIC_SITE_URL', undefined],
    ['NEXT_PUBLIC_SITE_URL', 'http://purla.example'],
    ['NEXT_PUBLIC_SITE_URL', 'https://purla.example/path'],
    ['NEXT_PUBLIC_SITE_URL', 'https://purla.example/?a=1'],
    ['NEXT_PUBLIC_SITE_URL', 'https://purla.example#x'],
    ['NEXT_PUBLIC_SITE_URL', 'https://user:pass@purla.example'],
    ['NEXT_PUBLIC_SITE_URL', 'https://localhost'],
    ['NEXT_PUBLIC_SITE_URL', 'https://purla.example:8080'],
    ['NEXT_PUBLIC_SITE_URL', 'invalid'],
  ]) {
    assert.equal(getIndexableOrigin({ ...production, [key]: value }), null, `${key}=${value}`);
  }
});

test('locale links are reciprocal, with English as the default and no extra slash on /bg', () => {
  const origin = 'https://purla.example';
  assert.deepEqual(getAlternateUrls(origin, '/'), {
    en: 'https://purla.example/',
    bg: 'https://purla.example/bg',
    'x-default': 'https://purla.example/',
  });
  assert.equal(getLocalizedUrl(origin, '/gallery', 'bg'), 'https://purla.example/bg/gallery');
  assert.equal(getLocalizedUrl(origin, '/contact', 'en'), 'https://purla.example/contact');
});

test('sitemap uses only query-free eligible catalog routes, both languages, deduplicated and XML escaped', () => {
  const documents = [
    {
      _id: 'published',
      title: { bg: 'Обеци' },
      slug: { current: 'обеци-&-злато' },
      images: [
        { asset: { _ref: 'image-abc-100x100-jpg', url: 'https://cdn.sanity.io/image.jpg' } },
      ],
    },
    { _id: 'incomplete', title: { en: 'No photo' }, slug: { current: 'incomplete' }, images: [] },
  ];
  const paths = ['/', '/gallery', '/contact', ...eligibleProducts(documents).map(getProductPath)];
  const xml = getSitemapXml('https://purla.example', [...paths, '/gallery']);
  assert.equal((xml.match(/<loc>/g) ?? []).length, 8);
  assert.match(xml, /https:\/\/purla\.example\/bg\/gallery\/%D0%BE/);
  assert.match(xml, /%26/);
  assert.doesNotMatch(xml, /incomplete|\?category=|\?piece=/);
  assert.match(getSitemapXml('https://purla.example', ['/a&b']), /a&amp;b/);
});

test('robots advertises a sitemap only for the public origin and allows crawlers to read noindex', () => {
  assert.equal(getRobotsText(null), 'User-agent: *\nAllow: /\n');
  assert.equal(
    getRobotsText('https://purla.example'),
    'User-agent: *\nAllow: /\nSitemap: https://purla.example/sitemap.xml\n'
  );
});
