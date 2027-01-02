# Inquiries — safe setup and activation

The public site and the API are **disabled by default for sending**. There is one Contact page and one POST endpoint (`/api/inquiry`), shared by general or item-specific inquiries. The latter link carries a public Sanity document ID; the server always rechecks the eligible published catalog before sending. No production CMS writes, extra database, attachments, customer accounts or new npm packages.

The form requires email and message only, with an optional name (omitted from delivery when absent). It warns against sending sensitive data, IDs, documents or payment details. There are no marketing subscriptions through this endpoint. See the [data minimisation rules](PRIVACY.md#privacy-by-design-and-data-minimisation).

## Local development (no domain needed)

1. Create a free Resend account with your existing Gmail address. Create a **sending access** API key in its dashboard. Keep it private.
2. Copy the following configuration to the ignored `.env.local` (alongside the existing Sanity public identifiers). Use the exact Gmail address registered in Resend, not a customer's address. The Cloudflare values below are **publicly documented dummy test credentials**, not real secrets.

   ```dotenv
   INQUIRY_MODE=test
   INQUIRY_ORIGIN=http://localhost:3000
   TURNSTILE_SITE_KEY=1x00000000000000000000AA
   TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
   RESEND_API_KEY=<your sending-only key>
   INQUIRY_FROM_EMAIL=onboarding@resend.dev
   INQUIRY_TO_EMAIL=<your registered Gmail>
   ```

3. Run `yarn dev`, open http://localhost:3000/contact, send **synthetic test details only** (both with and without a name) and check Gmail/spam. Repeat from an item detail page and test BG/EN and theme changes. Reply-to will be the test email address; do not click Reply on fabricated addresses.
4. To stop sending, remove `INQUIRY_MODE` or change it to `off`, then restart. Do not expose the local development server publicly.

The dummy keys intentionally do not prove bot resistance, so the server only accepts this specific pair in local development on a loopback origin. They never enable a Vercel deployment. Test mode sends through Resend's restricted onboarding sender and is deliberately disallowed in production. No API credentials, Gmail password, recipient or secret Turnstile key appear in client props or NEXT_PUBLIC variables.

## Protected Vercel Preview (optional)

Preview is off unless separately configured. Use deployment protection and a separate real Turnstile widget configured for the chosen exact preview hostname, not dummy keys. Configure the WAF rule below and confirm it is active before setting `INQUIRY_WAF_READY=true` in Preview. Set test mode, the exact HTTPS preview origin, preview site/secret keys, and a sending-only Resend test key and account-email recipient. Do not use real customer data or enable Preview on public/unprotected deployments. A changed preview hostname requires matching widget and origin configuration; otherwise submissions fail. Only the site key and a test-mode notice are exposed to the UI.

## Production — separate owner-approved activation

Do not activate until the brand/domain, hosting plan, privacy notice and security settings have been reviewed. Complete the [privacy checklist and bilingual draft](PRIVACY.md) and publish the approved notice in the reviewed application configuration first. Live sending will remain disabled in the server configuration until a published notice exists; test mode is unaffected.

1. Choose and register a domain, configure it on Vercel, and verify a sending domain/subdomain in Resend using the DNS records supplied by Resend (SPF/DKIM; review DMARC). An address on that verified domain is the sender; the existing Gmail can remain the private recipient. It is not necessary to buy a mailbox for the sending address merely to deliver to Gmail.
2. Create a separate real Cloudflare Turnstile managed widget for the exact canonical production hostname. Use a sending-only Resend key restricted to the verified domain. Keep the public site key and secret separate.
3. In Vercel → Project → Firewall, add a Rate Limit rule for the normalized framework **Route** equal to `/api/inquiry` (all methods), with IP counting, fixed window, 5 requests per 60 seconds, and deny/rate-limit action. Confirm that the rule matches the API route including normalized/alternate paths; if the Route condition is not available, use an equivalent request-path rule and verify all aliases/variants before activation. Configure this on the actual deployment and ensure the plan supports it. WAF limits are shared at the hosting layer, not a per-instance in-memory timer; regional/distributed abuse can still exceed an individual limit, so monitor quotas. Do not configure an Allow rule which bypasses the limit.
4. With sending still disabled, send at least six requests within the window from one test IP (use e.g. POST JSON `{}`, no emails are sent). Confirm the first requests return the application's disabled/invalid response and the excess receives HTTP 429 at the firewall. Repeat on relevant canonical aliases, trailing slash/localized paths if routed, and preview if used. Verify in Vercel Firewall logs. **Only then** set `INQUIRY_WAF_READY=true`. This variable is the owner's attestation, not automatic detection of the firewall; rate limiting cannot be verified from this repository alone.
5. In Vercel Production env only set `INQUIRY_MODE=live`, `INQUIRY_ORIGIN=https://<canonical-host>` (no trailing slash/path), `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, `INQUIRY_TO_EMAIL` and the WAF attestation above. Redirect alternate domains to the canonical site. Redeploy after configuration changes. Do not copy test keys, a test sender, or preview config into production. To disable, remove the mode and redeploy; the API will return 503 when config is incomplete or invalid.
6. Verify a real controlled inquiry and actual receipt, Reply-To, provider errors, bot failure, rate limiting, keyboard navigation, both languages, mobile and both themes. Confirm public contact/brand details and complete the appropriate privacy notice including provider terms/DPA, retention, lawful handling and rights before inviting real users. The page's concise form disclosure is not a full privacy policy.

## Security and operations

- Only JSON POST, exact configured Origin, 16 KB body limit; bounded text fields, no arbitrary recipient/sender/subject, no uploads. Wrong methods/origin/content types and unknown fields are rejected.
- Server-side Turnstile Siteverify checks success, action and hostname (only the known localhost dummy pair uses Cloudflare's documented dummy response). A new token is required after each attempt. Real tokens can expire/replay; verification outages fail closed. Never accept a token based solely on client UI.
- Emails use plain text and fixed From/To/subject with validated Reply-To. A keyed, opaque digest of normalized content is sent as a Resend idempotency key (24 hours); identical retries/double submits do not send a second email during that window. If receipt is uncertain, retry the same content; provider acceptance is not a guarantee of inbox delivery.
- No raw messages, addresses, tokens or provider responses are deliberately written to application logs or Sanity. Cloudflare handles verification and related technical data; Resend and the recipient mailbox handle inquiry personal data. Disable unnecessary tracking, review retention and access, and enable MFA on provider/mail accounts. The external services may keep their own logs; review their settings.
- Vercel WAF is a mandatory operator-configured guard before remote sending; synthetic tests exercise malformed input, unpublished items, failed challenges/requests, idempotency and error paths with mocks. Live 429 and real receipt cannot be claimed until configured and tested in the hosting account. No production activation is part of the PR.

References: [Resend testing restriction](https://resend.com/docs/api-reference/errors), [verified domains](https://resend.com/docs/dashboard/domains/introduction), [sending API](https://resend.com/docs/api-reference/emails/send-email), [Turnstile validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [dummy keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/), [Vercel WAF rules](https://vercel.com/docs/vercel-firewall/vercel-waf/rule-configuration), [rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).
