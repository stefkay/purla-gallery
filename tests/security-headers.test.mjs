import assert from 'node:assert/strict';
import test from 'node:test';
import nextConfig from '../next.config.ts';

test('public routes have baseline security headers without imposing a resource-loading CSP', async () => {
  assert.equal(nextConfig.poweredByHeader, false);
  const routes = await nextConfig.headers();
  const publicRoute = routes.find(({ source }) => source === '/:path*');
  assert.ok(publicRoute);
  const headers = Object.fromEntries(publicRoute.headers.map(({ key, value }) => [key, value]));

  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['Permissions-Policy'], 'camera=(), microphone=(), geolocation=()');
  assert.equal(
    headers['Content-Security-Policy'],
    "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'"
  );
  // This limited CSP deliberately leaves Next's scripts, local fonts,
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
    const preview = (await nextConfig.headers()).find((route) => route.source === '/:path*');
    assert.ok(
      preview.headers.some(
        ({ key, value }) => key === 'X-Robots-Tag' && value === 'noindex, nofollow'
      )
    );

    process.env.VERCEL_ENV = 'production';
    const production = (await nextConfig.headers()).find((route) => route.source === '/:path*');
    assert.deepEqual(
      production.headers,
      preview.headers.filter(({ key }) => key !== 'X-Robots-Tag')
    );

    delete process.env.NEXT_PUBLIC_SITE_URL;
    const unconfigured = (await nextConfig.headers()).find((route) => route.source === '/:path*');
    assert.deepEqual(unconfigured.headers, preview.headers);
  } finally {
    for (const key of keys) {
      if (original[key] === undefined) delete process.env[key];
      else process.env[key] = original[key];
    }
  }
});

test('only versioned font assets receive a long immutable cache lifetime', async () => {
  const routes = await nextConfig.headers();
  const fonts = routes.find(({ source }) => source === '/fonts/v1/:path*');
  assert.deepEqual(fonts?.headers, [
    { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
  ]);
  assert.equal(
    routes
      .find(({ source }) => source === '/:path*')
      .headers.some(({ key }) => key === 'Cache-Control'),
    false
  );
});
