import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getInquiryConfig,
  parseInquiry,
  submitInquiry,
  makeEmail,
  inquiryKey,
} from '../src/server/inquiry.ts';
import { eligibleProducts } from '../src/utils/catalog.ts';

const valid = {
  name: 'Test Visitor',
  email: 'visitor@example.net',
  message: 'A question about leather earrings.',
  locale: 'bg',
  productId: null,
  token: 'valid-token',
};
const local = {
  NODE_ENV: 'development',
  INQUIRY_MODE: 'test',
  INQUIRY_ORIGIN: 'http://localhost:3000',
  TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
  TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
  RESEND_API_KEY: 're_test_fixture',
  INQUIRY_FROM_EMAIL: 'onboarding@resend.dev',
  INQUIRY_TO_EMAIL: 'owner@example.net',
};
const production = {
  ...local,
  NODE_ENV: 'production',
  VERCEL: '1',
  VERCEL_ENV: 'production',
  INQUIRY_MODE: 'live',
  INQUIRY_ORIGIN: 'https://example.net',
  INQUIRY_FROM_EMAIL: 'inquiries@send.example.net',
  TURNSTILE_SITE_KEY: 'real-site-key-fixture',
  TURNSTILE_SECRET_KEY: 'real-secret-key-fixture',
  INQUIRY_WAF_READY: 'true',
};
const live = getInquiryConfig(production, true);
const image = {
  asset: { _ref: 'image-example-600x800-jpg', url: 'https://example.net/image.jpg' },
};
const products = eligibleProducts([
  {
    _id: 'published-id',
    slug: { current: 'earrings' },
    title: { en: 'Studs', bg: 'Обеци' },
    images: [image],
    productNumber: 'SKU-01',
  },
  { _id: 'invalid-id', slug: { current: 'broken' }, title: { en: 'Incomplete' }, images: [] },
]);

test('sending defaults to disabled; test mode is only localhost development or an explicitly protected preview', () => {
  assert.equal(getInquiryConfig({}), null);
  assert.equal(getInquiryConfig(local).dummy, true);
  assert.equal(getInquiryConfig({ ...local, NODE_ENV: 'production' }), null);
  assert.equal(getInquiryConfig({ ...local, INQUIRY_ORIGIN: 'https://example.net' }), null);
  assert.equal(getInquiryConfig({ ...local, INQUIRY_FROM_EMAIL: 'wrong@example.net' }), null);
  const preview = {
    ...production,
    VERCEL_ENV: 'preview',
    INQUIRY_MODE: 'test',
    INQUIRY_FROM_EMAIL: 'onboarding@resend.dev',
  };
  assert.equal(getInquiryConfig(preview).mode, 'test');
  assert.equal(getInquiryConfig({ ...preview, VERCEL_ENV: 'production' }), null);
  assert.equal(
    getInquiryConfig({ ...preview, TURNSTILE_SECRET_KEY: local.TURNSTILE_SECRET_KEY }),
    null
  );
  assert.equal(getInquiryConfig({ ...preview, INQUIRY_WAF_READY: 'false' }), null);
});

test('production requires explicit live mode, a published privacy notice, correct origin, WAF attestation and real Turnstile credentials', () => {
  assert.equal(live.mode, 'live');
  assert.equal(getInquiryConfig(production, false), null);
  for (const change of [
    { INQUIRY_MODE: 'off' },
    { VERCEL_ENV: 'preview' },
    { INQUIRY_WAF_READY: 'false' },
    { INQUIRY_ORIGIN: 'http://example.net' },
    { INQUIRY_ORIGIN: 'https://example.net/path' },
    { INQUIRY_FROM_EMAIL: 'onboarding@resend.dev' },
    { RESEND_API_KEY: '' },
    { TURNSTILE_SITE_KEY: local.TURNSTILE_SITE_KEY },
    { TURNSTILE_SECRET_KEY: local.TURNSTILE_SECRET_KEY },
    { INQUIRY_TO_EMAIL: 'owner@example.net\r\nBcc: other@example.net' },
  ])
    assert.equal(
      getInquiryConfig({ ...production, ...change }, true),
      null,
      JSON.stringify(change)
    );
});

test('valid fields normalize input; malformed or unexpected fields fail closed', () => {
  assert.deepEqual(
    parseInquiry({
      ...valid,
      name: ' Test Visitor ',
      message: ' A question about leather earrings. ',
    }),
    valid
  );
  for (const body of [
    null,
    [],
    {},
    { ...valid, name: 7 },
    { ...valid, name: [] },
    { ...valid, name: 'Test\nVisitor' },
    { ...valid, name: '\x00' },
    { ...valid, name: 'a'.repeat(101) },
    { ...valid, email: '' },
    { ...valid, email: null },
    { ...valid, email: 'bad email' },
    { ...valid, email: 'visitor@example.net\r\nBcc: victim@example.net' },
    { ...valid, message: 'short' },
    { ...valid, message: 'a'.repeat(2001) },
    { ...valid, message: 'valid text\x00' },
    { ...valid, locale: 'de' },
    { ...valid, productId: 'drafts.item' },
    { ...valid, productId: 'versions.release.item' },
    { ...valid, productId: ['published-id'] },
    { ...valid, productId: '../private' },
    { ...valid, token: '' },
    { ...valid, token: 'x'.repeat(2049) },
    { ...valid, token: 'invalid token' },
    { ...valid, to: 'attacker@example.net' },
    { ...valid, subject: 'Injected header' },
    { ...valid, productTitle: 'fake' },
  ])
    assert.equal(parseInquiry(body), null, JSON.stringify(body));
});

test('optional name is normalized to null, and omitted names are not included in email delivery', async () => {
  const { name: _, ...withoutName } = valid;
  const absent = parseInquiry(withoutName);
  assert.deepEqual(absent, { ...valid, name: null });
  for (const name of ['', '   ', null]) {
    const input = parseInquiry({ ...valid, name });
    assert.deepEqual(input, absent);
    assert.equal(inquiryKey(input, live), inquiryKey(absent, live));
  }
  assert.notEqual(inquiryKey(parseInquiry(valid), live), inquiryKey(absent, live));
  assert.doesNotMatch(makeEmail(absent, undefined, live).text, /Name:/);
  assert.match(makeEmail(parseInquiry(valid), undefined, live).text, /Name: Test Visitor/);

  const { calls, request } = fakeRequest();
  assert.equal(await submitInquiry(absent, live, async () => [], request), 'sent');
  assert.equal(calls[1].body.reply_to, valid.email);
  assert.doesNotMatch(calls[1].body.text, /Name:/);
  assert.match(calls[1].body.text, /Email: visitor@example.net/);
});

function fakeRequest({
  verification = { success: true, hostname: 'example.net', action: 'inquiry' },
  emailStatus = 200,
  emailData = { id: 'mock-delivery-id' },
  error = false,
} = {}) {
  const calls = [];
  const request = async (url, options) => {
    calls.push({ url, options, body: JSON.parse(options.body) });
    if (error) throw new Error('offline');
    return url.includes('siteverify')
      ? Response.json(verification)
      : Response.json(emailData, { status: emailStatus });
  };
  return { calls, request };
}

test('general inquiry never reads Sanity and uses fixed addresses and safe plain text', async () => {
  const { calls, request } = fakeRequest();
  const input = parseInquiry({ ...valid, message: '<script>not executable</script>' });
  assert.equal(
    await submitInquiry(
      input,
      live,
      async () => {
        throw new Error('unexpected catalog read');
      },
      request
    ),
    'sent'
  );
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0].body, { secret: live.secret, response: input.token });
  assert.equal(calls[0].options.redirect, 'error');
  assert.equal(calls[1].body.from, production.INQUIRY_FROM_EMAIL);
  assert.deepEqual(calls[1].body.to, [production.INQUIRY_TO_EMAIL]);
  assert.equal(calls[1].body.reply_to, valid.email);
  assert.equal(calls[1].body.html, undefined);
  assert.match(calls[1].body.text, /<script>not executable<\/script>/);
  assert.equal(calls[1].options.headers.Authorization, 'Bearer re_test_fixture');
  assert.match(calls[1].options.headers['Idempotency-Key'], /^inquiry-[a-f0-9]{64}$/);
});

test('item identity is resolved from current eligible products; unknown, draft-only and incomplete items cannot send', async () => {
  const { calls, request } = fakeRequest();
  const input = parseInquiry({ ...valid, productId: 'published-id' });
  assert.equal(await submitInquiry(input, live, async () => products, request), 'sent');
  assert.match(calls[1].body.text, /Item: Обеци/);
  assert.match(calls[1].body.text, /ID: published-id/);
  assert.match(calls[1].body.text, /https:\/\/example\.net\/bg\/gallery\/earrings/);
  assert.match(calls[1].body.text, /Reference: SKU-01/);
  for (const productId of ['unpublished-id', 'missing-id', 'invalid-id']) {
    const { calls, request } = fakeRequest();
    assert.equal(
      await submitInquiry(
        parseInquiry({ ...valid, productId }),
        live,
        async () => products,
        request
      ),
      'missingProduct'
    );
    assert.equal(calls.length, 1);
  }
  assert.equal(
    await submitInquiry(
      input,
      live,
      async () => {
        throw Error('CMS error');
      },
      request
    ),
    'unavailable'
  );
});

test('invalid, replayed, expired or wrong-host/action tokens never reach Sanity or Resend', async () => {
  for (const verification of [
    { success: false, 'error-codes': ['timeout-or-duplicate'] },
    { success: true, hostname: 'evil.example', action: 'inquiry' },
    { success: true, hostname: 'example.net', action: 'other' },
    { success: true, hostname: 'example.net' },
    { success: 'true', hostname: 'example.net', action: 'inquiry' },
  ]) {
    const { calls, request } = fakeRequest({ verification });
    assert.equal(
      await submitInquiry(
        parseInquiry({ ...valid, productId: 'published-id' }),
        live,
        async () => {
          throw Error('unexpected read');
        },
        request
      ),
      'challenge'
    );
    assert.equal(calls.length, 1);
  }
});

test('same normalized inquiry uses the same opaque idempotency key even with a fresh challenge', () => {
  const first = parseInquiry(valid);
  const retry = parseInquiry({ ...valid, token: 'another-token', name: ' Test Visitor ' });
  assert.equal(inquiryKey(first, live), inquiryKey(retry, live));
  assert.notEqual(
    inquiryKey(first, live),
    inquiryKey({ ...first, message: 'Different message.' }, live)
  );
  assert.notEqual(
    inquiryKey(first, live),
    inquiryKey({ ...first, productId: 'published-id' }, live)
  );
  assert.notEqual(inquiryKey(first, live), inquiryKey(first, { ...live, apiKey: 'different-key' }));
  assert.equal(makeEmail(first, undefined, live).subject, 'General inquiry');
});

test('provider network, quota, malformed responses and delivery errors do not claim success', async () => {
  for (const opts of [
    { error: true },
    { emailStatus: 429 },
    { emailStatus: 500 },
    { emailData: {} },
  ]) {
    const { request } = fakeRequest(opts);
    assert.equal(
      await submitInquiry(parseInquiry(valid), live, async () => [], request),
      'unavailable'
    );
  }
});
