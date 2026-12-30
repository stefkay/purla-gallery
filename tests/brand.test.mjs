import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BRAND, withBrandName } from '../src/config/brand.ts';

test('both locale dictionaries use the configured public brand without mutating templates', () => {
  for (const locale of ['en', 'bg']) {
    const messages = JSON.parse(
      readFileSync(new URL(`../public/locales/${locale}/common.json`, import.meta.url), 'utf8')
    );
    for (const field of [
      'siteTitle',
      'siteDescription',
      'galleryMetaTitle',
      'galleryMetaDescription',
    ]) {
      assert.ok(messages[field].includes('{brand}'), `${locale}:${field}`);
    }

    const current = withBrandName(messages);
    const renamed = withBrandName(messages, 'New & Co');
    for (const [field, template] of Object.entries(messages)) {
      assert.equal(current[field], template.replaceAll('{brand}', BRAND.name));
      assert.equal(renamed[field], template.replaceAll('{brand}', 'New & Co'));
      assert.ok(!current[field].includes('{brand}'));
    }
    assert.ok(messages.siteTitle.includes('{brand}'));
  }
});

test('brand text substitution preserves literal special characters and replaces every occurrence', () => {
  assert.deepEqual(withBrandName({ title: '{brand} | {brand}', contact: 'Contact' }, '$& Studio'), {
    title: '$& Studio | $& Studio',
    contact: 'Contact',
  });
});

test('configured logo variants and favicon are present in public assets', () => {
  for (const path of [BRAND.logo.light, BRAND.logo.dark, BRAND.favicon]) {
    assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), path);
  }
});
