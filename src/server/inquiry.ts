import { createHmac } from 'node:crypto';
import type { Product } from '../types/product';
import { getProductTitle, getProductPath } from '../utils/catalog.ts';
import type { Locale } from '../types/locale';
import { getPublishedPrivacyNotice } from '../config/privacy.ts';

const testSiteKey = '1x00000000000000000000AA';
const testSecret = '1x0000000000000000000000000000000AA';
export const INQUIRY_ACTION = 'inquiry';
const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
const productIdPattern = /^[A-Za-z0-9_-][A-Za-z0-9._-]{0,127}$/;

function validEmail(value: string) {
  return value.length <= 254 && !/\s/.test(value) && emailPattern.test(value);
}

export type InquiryConfig = {
  mode: 'test' | 'live';
  origin: string;
  siteKey: string;
  secret: string;
  apiKey: string;
  from: string;
  to: string;
  dummy: boolean;
};

// Off by default. Local test keys cannot enable a public deployment. The WAF
// flag is an operator attestation, not a substitute for configuring the rule.
export function getInquiryConfig(
  env: NodeJS.ProcessEnv = process.env,
  privacyNoticePublished = Boolean(getPublishedPrivacyNotice())
): InquiryConfig | null {
  const {
    INQUIRY_MODE: mode,
    INQUIRY_ORIGIN: origin,
    TURNSTILE_SITE_KEY: siteKey,
    TURNSTILE_SECRET_KEY: secret,
    RESEND_API_KEY: apiKey,
    INQUIRY_FROM_EMAIL: from,
    INQUIRY_TO_EMAIL: to,
  } = env;
  if (
    (mode !== 'test' && mode !== 'live') ||
    !origin ||
    !siteKey ||
    !secret ||
    !apiKey ||
    !from ||
    !to ||
    !validEmail(from) ||
    !validEmail(to)
  )
    return null;

  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return null;
  }
  if (url.origin !== origin) return null;
  const local =
    !env.VERCEL &&
    !env.VERCEL_ENV &&
    env.NODE_ENV === 'development' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) &&
    ['http:', 'https:'].includes(url.protocol);
  const deployed =
    env.VERCEL === '1' && url.protocol === 'https:' && env.INQUIRY_WAF_READY === 'true';
  if (mode === 'test' && !(local || (deployed && env.VERCEL_ENV === 'preview'))) return null;
  // Live sending requires an approved notice. Test mode is unchanged.
  if (mode === 'live' && !(deployed && env.VERCEL_ENV === 'production' && privacyNoticePublished))
    return null;
  if (mode === 'test' && from !== 'onboarding@resend.dev') return null;
  if (mode === 'live' && /@(?:[^@]+\.)?resend\.dev$/i.test(from)) return null;

  // Cloudflare's documented dummy pair is for localhost development only.
  const dummy = siteKey === testSiteKey && secret === testSecret;
  const looksLikeTestKey = (key: string) => /^[123]x0{15,}/.test(key);
  if ((looksLikeTestKey(siteKey) || looksLikeTestKey(secret)) && !(local && dummy)) return null;

  return { mode, origin, siteKey, secret, apiKey, from, to, dummy };
}

export type InquiryInput = {
  name: string | null;
  email: string;
  message: string;
  locale: Locale;
  productId: string | null;
  token: string;
};

export function isProductId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    !/\s/.test(value) &&
    productIdPattern.test(value) &&
    !value.startsWith('drafts.') &&
    !value.startsWith('versions.')
  );
}

export function parseInquiry(value: unknown): InquiryInput | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const fields = value as Record<string, unknown>;
  if (
    Object.keys(fields).some(
      (key) => !['name', 'email', 'message', 'locale', 'productId', 'token'].includes(key)
    )
  )
    return null;
  const { name, email, message, locale, productId, token } = fields;
  if (
    (name !== undefined && name !== null && typeof name !== 'string') ||
    typeof email !== 'string' ||
    typeof message !== 'string' ||
    typeof token !== 'string' ||
    (locale !== 'en' && locale !== 'bg') ||
    (productId !== null && !isProductId(productId))
  )
    return null;
  const rawName = typeof name === 'string' ? name : '';
  const cleanName = rawName.trim() || null;
  const cleanEmail = email.trim();
  const cleanMessage = message.trim().replace(/\r\n?/g, '\n');
  if (
    rawName.length > 100 ||
    /[\x00-\x1f\x7f]/.test(rawName) ||
    email.length > 254 ||
    !validEmail(cleanEmail) ||
    message.length > 2000 ||
    cleanMessage.length < 10 ||
    /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(cleanMessage) ||
    !token ||
    token.length > 2048 ||
    /\s/.test(token)
  )
    return null;
  return { name: cleanName, email: cleanEmail, message: cleanMessage, locale, productId, token };
}

type Fetcher = typeof fetch;

export type InquiryResult = 'sent' | 'challenge' | 'missingProduct' | 'unavailable';

// Only the verification token (not the inquiry text or email) goes to Cloudflare.
export async function verifyChallenge(
  input: InquiryInput,
  settings: InquiryConfig,
  request: Fetcher
) {
  const response = await request('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: settings.secret, response: input.token }),
    signal: AbortSignal.timeout(6000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Verification unavailable');
  const result = await response.json();
  if (result?.success !== true) return false;
  return settings.dummy
    ? result.hostname === 'example.com'
    : result.hostname === new URL(settings.origin).hostname && result.action === INQUIRY_ACTION;
}

export function makeEmail(
  input: InquiryInput,
  product: Product | undefined,
  settings: InquiryConfig
) {
  const context = product
    ? [
        `Item: ${getProductTitle(product, input.locale)}`,
        `ID: ${product._id}`,
        product.productNumber ? `Reference: ${product.productNumber}` : '',
        `Link: ${settings.origin}${input.locale === 'bg' ? '/bg' : ''}${getProductPath(product)}`,
        '',
      ]
        .filter(Boolean)
        .join('\n') + '\n\n'
    : '';
  return {
    from: settings.from,
    to: [settings.to],
    reply_to: input.email,
    subject: product ? 'Product inquiry' : 'General inquiry',
    text: `${context}${input.name ? `Name: ${input.name}\n` : ''}Email: ${input.email}\nLanguage: ${input.locale}\n\n${input.message}`,
  };
}

// A keyed digest avoids raw personal information in the provider's idempotency
// key and makes concurrent identical submissions/retries safe for 24 hours.
export function inquiryKey(input: InquiryInput, settings: InquiryConfig) {
  const { name, email, message, productId, locale } = input;
  return (
    'inquiry-' +
    createHmac('sha256', settings.apiKey)
      .update(JSON.stringify([name, email, message, productId, locale, settings.from, settings.to]))
      .digest('hex')
  );
}

export async function submitInquiry(
  input: InquiryInput,
  settings: InquiryConfig,
  fetchProducts: () => Promise<Product[]>,
  request: Fetcher = fetch
): Promise<InquiryResult> {
  try {
    if (!(await verifyChallenge(input, settings, request))) return 'challenge';
    const product =
      input.productId === null
        ? undefined
        : (await fetchProducts()).find((piece) => piece._id === input.productId);
    if (input.productId !== null && !product) return 'missingProduct';
    const response = await request('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${settings.apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': inquiryKey(input, settings),
      },
      body: JSON.stringify(makeEmail(input, product, settings)),
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
    if (!response.ok) return 'unavailable';
    const result = await response.json();
    return typeof result?.id === 'string' && result.id.length > 0 ? 'sent' : 'unavailable';
  } catch {
    // Don't log provider payloads, recipient addresses, tokens or user messages.
    return 'unavailable';
  }
}
