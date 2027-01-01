import assert from 'node:assert/strict';
import test from 'node:test';
import nextConfig from '../next.config.ts';

test('public routes have baseline security headers without imposing a resource-loading CSP', async () => {
  assert.equal(nextConfig.poweredByHeader, false);
  const routes = await nextConfig.headers();
  assert.equal(routes.length, 1);
  assert.equal(routes[0].source, '/:path*');
  const headers = Object.fromEntries(routes[0].headers.map(({ key, value }) => [key, value]));

  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['Permissions-Policy'], 'camera=(), microphone=(), geolocation=()');
  assert.equal(
    headers['Content-Security-Policy'],
    "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'"
  );
  // This limited CSP deliberately leaves Next's scripts, Google Fonts,
  // Sanity photography and Turnstile's external iframe/script unaffected.
  assert.doesNotMatch(headers['Content-Security-Policy'], /default-src|script-src|frame-src/);
});

test('preview is noindex; configured production removes only the noindex header', async () => {
  const keys = ['NODE_ENV', 'VERCEL_ENV', 'NEXT_PUBLIC_SITE_URL'];
  const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  try {
    process.env.NODE_ENV = 'production';
    process.env.NEXT_PUBLIC_SITE_URL = 'https://purla.example';
    process.env.VERCEL_ENV = 'preview';
    const [preview] = await nextConfig.headers();
    assert.ok(
      preview.headers.some(
        ({ key, value }) => key === 'X-Robots-Tag' && value === 'noindex, nofollow'
      )
    );

    process.env.VERCEL_ENV = 'production';
    const [production] = await nextConfig.headers();
    assert.deepEqual(
      production.headers,
      preview.headers.filter(({ key }) => key !== 'X-Robots-Tag')
    );

    delete process.env.NEXT_PUBLIC_SITE_URL;
    const [unconfigured] = await nextConfig.headers();
    assert.deepEqual(unconfigured.headers, preview.headers);
  } finally {
    for (const key of keys) {
      if (original[key] === undefined) delete process.env[key];
      else process.env[key] = original[key];
    }
  }
});
