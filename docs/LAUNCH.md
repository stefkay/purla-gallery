# Production launch checklist

Purla is a bilingual public gallery with optional inquiries, not an online checkout. This checklist is for the maintainer; ticking a box means the actual configuration or behavior has been verified, not just that code exists. No account access, billing changes, DNS changes, data exports or production activation are implied by this PR.

## 1. Before selecting a domain

- [ ] Confirm the current brand and desired canonical host. Until then, keep preview protection, noindex and live inquiry sending disabled.
- [ ] Confirm GitHub, Vercel, Sanity, Resend, Cloudflare and Gmail ownership, MFA/passkeys where supported, recovery options and access roles. Remove obsolete credentials/access only after confirming they are unused. Keep the two existing lockfiles and PR checks; consider branch protection with required checks that actually run for each change.
- [ ] Review the hosting and CMS plans and enabled usage alerts/limits in the dashboards. [Vercel Hobby terms](https://vercel.com/legal/terms) restrict Hobby to personal or non-commercial use; confirm an eligible plan for a business gallery even before enabling checkout. Check firewall availability/limits and [Sanity plans](https://www.sanity.io/pricing) against actual usage. No additional subscription is introduced by this PR.
- [ ] Review Sanity's members, roles, API tokens and allowed CORS origins. Public catalog reads intentionally use a public dataset with no write token; never store customer inquiries, private details or secrets there. Allow only the actual Studio origins (including localhost for local editing) to send authenticated browser requests. Never allow credentialed wildcard origins. Server-side gallery reads do not need an authenticated browser CORS origin. See [Sanity CORS guidance](https://www.sanity.io/docs/content-lake/cors).
- [ ] Check that Vercel server-only secrets are scoped to the intended environment; never put tokens, mail addresses used privately or API secrets in a NEXT_PUBLIC variable or GitHub commit. Keep production and protected test keys separate.
- [ ] Export a Sanity backup including photos; keep original artwork separately. See backup procedure below.

## 2. Public gallery hardening (code + verification)

The Next.js configuration adds the following response headers to its existing application-wide rule:

| Header | Purpose |
| --- | --- |
| Content-Security-Policy | Prevent embedding the gallery in other sites, disallow plug-in objects, constrain HTML base URLs and native form submissions to the same origin. |
| X-Frame-Options: DENY | Legacy compatibility for frame denial. |
| Permissions-Policy | Disable unused camera, microphone and geolocation APIs. |
| X-Content-Type-Options / Referrer-Policy | Retain existing MIME sniffing and cross-origin referrer protections. |

The Next.js disclosure header is disabled (not a substitute for updates). The limited CSP intentionally does **not** restrict script, style, image, frame loading or network connections: it is not a full XSS-mitigation CSP. Frame ancestors are different from loaded child iframes, so the existing Turnstile iframe is not blocked by that directive. Direct public gallery URLs are intended; this policy disallows embedding the page in an iframe (including a future visual editing iframe). Studio is a separate application and is unaffected. Revisit the policy if embedding or payments are introduced.

A stricter resource-loading CSP requires a separate compatibility review, starting with report-only validation for Next's static pages, ISR, inline data/JSON-LD, Google Fonts, Sanity images and [Turnstile](https://developers.cloudflare.com/turnstile/reference/content-security-policy/). Do not introduce per-request nonce rendering solely for this small gallery. Vercel provides [HTTPS/HSTS](https://vercel.com/docs/cdn-security/encryption); verify the actual canonical host rather than adding an arbitrary preload or subdomain-wide policy.

- [ ] In the latest protected preview, inspect the response headers on home, gallery, detail, Contact, BG pages, API and a 404 (DevTools Network or an authenticated request). Confirm the CSP/frame-denial headers, nosniff/referrer policy, no X-Powered-By and preview noindex.
- [ ] Test Contact with the existing local synthetic-data workflow in [INQUIRIES.md](INQUIRIES.md). Verify Turnstile renders in both themes and languages, sending succeeds in the configured test mode, and no new CSP-related browser console errors appear. The direct-preview login, real provider requests and firewall rules must be verified by the maintainer.

## 3. Domain and inquiry activation (after approval)

- [ ] Register the chosen domain with renewal/recovery configured. In Vercel Settings → Domains add the chosen host and any desired www alias. Use the actual DNS values supplied by Vercel, preserve unrelated MX/TXT records, verify HTTPS and redirect aliases to one canonical host. [Vercel domain guide](https://vercel.com/docs/domains/working-with-domains/add-a-domain).
- [ ] Review the [production SEO configuration](SEO.md#before-launch) and set NEXT_PUBLIC_SITE_URL to the chosen HTTPS origin for **Production** only. Explicitly approve indexing/production deployment.
- [ ] Verify a sending domain/subdomain in Resend using its DNS records and review SPF/DKIM/DMARC. A verified sender can deliver to the existing private Gmail; a dedicated paid inbox is not required merely to send inquiries. Use a sending-only key; public contact identity and mailbox choice are separate.
- [ ] Before enabling live inquiries, follow [INQUIRIES.md](INQUIRIES.md#production--separate-owner-approved-activation) in order: exact origin, real Turnstile widget, WAF rule verified with synthetic failures, Resend keys, actual controlled delivery and reply-to. Never set the WAF readiness flag before verification.
- [ ] Review the [bilingual privacy draft and data inventory](PRIVACY.md) before accepting real visitor inquiries. Publish the approved notice separately; the live inquiry API fails closed until then. Identify the responsible business/person and privacy contact, purpose and retention of name/email/message, access/deletion process, provider terms and transfers, and any required notices/consent. Confirm applicable obligations with appropriate advice rather than copying a generic policy. Current gallery uses local theme storage, external Google Fonts, Sanity photos, Vercel hosting, Turnstile on enabled Contact and Resend/email for submissions. No analytics, marketing tracker or cart was added. Review these integrations and any necessary changes before activation. A short in-form disclosure is not a full privacy notice; the public policy needs real owner details.

- [ ] Review the [gallery Terms of Use](TERMS.md) with the actual operator details and applicable legal requirements before publishing. Verify the Contact form with and without a name, the warning about sensitive/unnecessary data, and that Privacy Policy and Terms links appear only when their approved content is published. Document how unnecessary sensitive information received through free text will be handled; do not activate sales on gallery-only terms.

## 4. Content, launch and rollback

- [ ] Check actual published titles, translations, alt text, slugs, reference numbers, EUR prices, categories, homepage story and promotion per [SEO checklist](SEO.md#content-checklist-in-sanity). Remove placeholders and check image rights.
- [ ] Review home, gallery, pagination/filter sharing, image viewer, Contact and price details in BG/EN, mobile/desktop and both themes. Follow [accessibility](ACCESSIBILITY.md) and [performance](PERFORMANCE.md); measure real Core Web Vitals after launch rather than treating fixture/build checks as field metrics.
- [ ] On the approved canonical host confirm HTTPS, redirects, headers, robots/sitemap, reciprocal language links and Search Console. Verify noindex stays on non-production deployments and that the production origin is indexable only when approved.
- [ ] Record the known-good Vercel deployment, last verified backup and account recovery details privately. If a release breaks inquiries, disable INQUIRY_MODE and redeploy; roll back the website to the known-good deployment if appropriate. Reverting code does not undo Sanity edits. Never import over production without separate approval and a recovery plan.

## Optional newsletter (separate activation)

- [ ] Before enabling newsletter collection, complete the [newsletter-specific consent, safety and provider checklist](NEWSLETTER.md#activation-and-acceptance-checks-future-implementation). Existing inquiry readiness is not sufficient. Confirm newsletter privacy disclosure, independently gated signup and verification, unsubscribe behavior, actual provider limits, domain authentication and tracking settings. No list imports or live broadcast during routine technical review.

## Sanity backup (owner runs locally)

Use the installed Studio CLI and an authenticated Sanity session with appropriate read access. Verify the project and dataset in studio/sanity.config.ts first. Run from the repository root:

```bash
mkdir -p "$HOME/Purla-backups"
yarn --cwd studio sanity datasets export production "$HOME/Purla-backups/purla-$(date +%Y-%m-%d-%H%M).tar.gz"
```

The first command creates a backup folder outside the repo; the second exports the configured production dataset and its assets to a timestamped archive. Verify the exact CLI syntax with `yarn --cwd studio sanity datasets export --help` if needed. Do not skip assets. Check export warnings and inspect the archive with `tar -tzf <backup-file>`; keep an encrypted/access-controlled second copy separately from the hosting account (e.g. private NAS/storage). Export before risky content/schema changes and periodically while adding models. Backups can include drafts and must never be committed or shared publicly. The repo holds schema/code; the archive is not a backup of DNS, users, roles or other provider settings. Test restore to a separate disposable dataset only after approval. See [Sanity export docs](https://www.sanity.io/docs/content-lake/exporting-data).
