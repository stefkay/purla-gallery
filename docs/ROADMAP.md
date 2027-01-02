# Purla Gallery — roadmap

Goal: stabilize the existing gallery before expanding content and customer inquiries, with future commerce readiness and minimal complexity.

Status: documentation PR #1, web dependency/security PR #2 and Studio/dependency-monitoring PR #3 were merged. Subsequent Dependabot updates were merged for the image URL builder, Studio and TypeScript. The gallery reliability PR #9 was merged. Dynamic categories PR #10 was merged; two-level category hierarchy PR #11 was merged. Secure inquiries PR #12, Contact hydration fix PR #13, the editorial homepage PR #14, homepage settings PR #15, brand story PR #16 and gallery discovery PR #17 were merged. Mark tasks complete only after the relevant PR has been reviewed and merged and checks are evidenced. Update this document as work progresses.

## Audit baseline

Source snapshot: [81cd82ba](https://github.com/stefkay/purla-gallery/commit/81cd82ba8906cc422244d9f2b1b76c432303a02b), reviewed 2026-12-27. The audit inspected 72 source/config/assets/lockfile files, queried npm metadata and ran Yarn Classic audit for both committed lockfiles.

The advisory counts were deduplicated by advisory ID: 229 (7 critical, 109 high, 91 moderate, 22 low) in the root audit and 100 (1 critical, 65 high, 31 moderate, 3 low) in Studio. These are historical dependency-tree findings, not counts of exploitable public-site vulnerabilities; dev/tooling packages and transitive paths are included. 192 root findings had a dependency path through the old root `sanity` package. Rerun scans after each dependency cleanup and assess actual exposure. No exploitation was tested or demonstrated.

The attempted frozen-lockfile install was stopped during dependency fetching; there is no verified baseline build, lint or typecheck result. Private Vercel/Sanity settings were not audited. Establish the baseline before claiming regressions have been prevented.

### Findings and priorities

| Priority | Finding | Evidence / remediation |
| --- | --- | --- |
| P0 | Framework security updates needed | Root Next.js 16.4.6 predates the December security release. Move to a patched compatible release; assess image optimization configuration. |
| P1 | New item links may return 404 | `src/pages/gallery/[slug].tsx`: `fallback: false` while the gallery has ISR. Use blocking fallback with correct not-found revalidation and test both locales. |
| P1 | Incompatible dependency range | `next-sanity@9.10.2` declares Next 14/15 peers, but root uses Next 16. Remove it if unnecessary, otherwise upgrade compatibly. Do not suppress peer conflicts. |
| P1 | Duplicate CMS tooling | Root Sanity 3.88.2 versus Studio 6.24.0, root config and unused live integration. Establish the active entry point before removing root tooling. |
| P1 | Missing quality gate | No test script or Actions workflow was present in the audited tree; baseline lint/types/build and add focused checks. |
| P1 | Optional CMS values treated as required | `src/interfaces/product.ts` and `ProductSEO.tsx` can disagree with optional schema fields. Fix null/locale fallbacks. |
| P1 | Structured data serialization | `ProductSEO.tsx` directly serializes CMS text into JSON-LD script; escape less-than characters and test generated output. |
| P2 | Cache consistency | `src/sanity/lib/client.ts` uses CDN for ISR; fetch fresh published data at regeneration time. |
| P2 | Styling/tooling duplication | Tailwind 3 with v4 PostCSS/merge packages; legacy TS palette alongside CSS tokens. Align versions and remove unused definitions after verification. |
| P2 | Unused root dependencies | lodash, lucide-preact, sass, @portabletext/react, and root Studio packages appear unused in public UI. Validate imports/build before removal. |
| P2 | Localization, build scripts and documentation | Hardcoded EN labels, outdated README runtime/setup and nested install scripts. Keep BG/EN consistent and installs reproducible. |

P0 = urgent security/build blocker; P1 = important correctness/maintenance issue; P2 = useful improvement. Do not block features on optional polish that has no practical benefit.

## Phases / proposed PRs

### 1. Project foundation and documentation

- [x] Review and merge the documentation-only PR: AGENTS.md, architecture and roadmap.
- [ ] Record any owner-approved adjustments in the same documents.

Acceptance: only documentation changes; agreed priorities, scope boundaries and review workflow are recorded.

### 2. Build baseline and security updates

The web upgrade PR also moves necessary root CMS cleanup forward (phase 3). The independent Studio and its lockfile stay unchanged for a dedicated follow-up. Vercel confirmed a successful deployment of the merged documentation baseline; the local baseline installation was blocked during fetching. The web workflow checks the gallery using only public Sanity identifiers. Studio checks and dependency monitoring are the scope of the dedicated follow-up.

Web upgrade verification (2026-12-27): Yarn Classic installation and frozen recheck, lint and TypeScript succeeded on Node 24.24.0. The updated root lockfile audit found 2 unique moderate advisories (both `minimatch` through TypeScript ESLint; patched releases require a new major outside the current declared range) and no high/critical advisories. Next.js compiled successfully locally, but page-data collection was blocked by a DNS/network error reaching the Sanity CDN in the local environment. Both the GitHub Actions web check and Vercel Preview subsequently succeeded. The owner merged PR #2 and confirmed the local Yarn installation and development startup.

- [ ] Verify fresh installs from both committed lockfiles, baseline lint, TypeScript and builds; record failures.
- [ ] Confirm Vercel and Studio runtime support; prefer a supported Node 24 LTS release and pin compatible Yarn Classic (1.22.22 candidate).
- [x] Prioritize the Next.js security release and compatible React/React DOM update, including matching eslint-config-next and regenerated lockfiles (PR #2).
- [x] Move the necessary root CMS cleanup forward without forcing an incompatible install (PR #2).
- [x] Document environment requirements and use reproducible frontend/Studio installs; separate nested postinstall/build scripts (PR #2).
- [ ] Add a minimal PR workflow for lint, typecheck, relevant tests as introduced, and frontend/Studio build where applicable; document required safe build configuration.
- [ ] Add dependency monitoring (two package directories); review branch protection/required checks with the maintainer.
- [x] Address JSON-LD escaping and relevant image allowlist/security-header hardening (PR #2).

Acceptance: compatible, patched framework; reproducible documented commands; meaningful PR checks; no intentional redesign, no production data writes. Report any remaining advisories and blocked checks. Do not postpone the security patch for nonessential tooling work.

### 3. Sanity and dependency cleanup

The owner advanced the standalone Studio and Vision to `6.28.2` in [b6d8e0e](https://github.com/stefkay/purla-gallery/commit/b6d8e0e20e8342e6bb9dd8332254c214c2830be8). The web check and Vercel deployment succeeded on that commit. Its Studio lockfile audit found 66 unique advisories (1 critical, 40 high, 22 moderate, 3 low), down from the original audit baseline of 100. Keep Sanity/Vision on the latest v6 line for this follow-up; v7 changes Studio defaults and removes APIs, and is not required by the current schemas. The Studio package can use ESLint 10 with its matching Studio ESLint config independently of the web package. No migration or deployment of Studio is included.

Studio follow-up verification (2026-12-27): regenerated its Yarn lockfile with compatible transitive updates, including the patched `@sanity/uuid` wrapper, and moved its lint tooling to ESLint 10 / Studio ESLint config 7. Audit on the resulting lockfile: 10 unique advisories (0 critical, 4 high, 6 moderate, 0 low), versus 66 on the owner-updated baseline and 100 at the original audit. The 4 high and 4 moderate findings remain in `js-yaml@3.13.1` and `smol-toml@1.5.2` via `sanity > @sanity/cli@8.43.1 > @vercel/frameworks@3.35.2`; the upstream dependencies are exact pins, and the CLI is already at its latest published version. Two moderate findings remain in CLI `minimatch` ranges that require a later major. Do not force versions outside the declared ranges; track upstream fixes, and use only trusted local files with the CLI. This is a dependency-tree result, not a finding of exploitability in the public gallery. The unchanged root lockfile audit still reports 2 moderate advisories and no high/critical.

Studio install, frozen lockfile recheck, lint, typecheck and static build succeeded locally. Its existing transitive Vision/CLI peer warnings do not prevent those checks. The independent Studio workflow checks the installed runtime rather than CDN auto-updates; normal deployment defaults stay unchanged. Dependabot proposes grouped weekly version-update PRs for the two package directories and GitHub Actions. Neither workflow deploys Studio, and no content data or schema changes were made.

- [x] Remove confirmed-unused root Studio config, live integration and root-only Studio dependencies (PR #2).
- [x] Use the direct Sanity client/image URL builder, preserving content projections, image references and routes (PR #2).
- [ ] Upgrade Studio within a compatible supported line; assess v7 separately against compatibility, security and migration cost.
- [ ] Remove proven-unused dependencies and files; keep UI/Studio dependencies required by actual usage.
- [x] Align Tailwind 3/PostCSS and merge utilities, update web package versions and lockfile (PR #2).
- [ ] Rerun audits in both packages, compare results, and document remaining findings and mitigation.

Acceptance: one authoritative Studio configuration, smaller dependency set, both applications build with compatible dependencies, unchanged content and UI. No automatic migration or deployment of Studio.

### 4. Gallery reliability and code consistency

The reliability follow-up uses the existing Pages Router and ISR interval, a single published catalog projection/eligibility helper, and Node 24's built-in test runner (no new dependency). It preserves stored IDs, slugs, schemas and layout. PR #9 was merged after the Web checks and Vercel Preview succeeded. The fixture-based production ISR check passed for both languages (new path and 200→404→200 lifecycle); full visual review of actual artwork was not performed because the preview required Vercel authentication. No production content was changed during testing.

- [x] Correct detail routes for newly published, removed and republished items; test unknown slugs and BG/EN routes.
- [x] Align ISR and CMS caching/published-content selection.
- [x] Consolidate the shared types, fix optional values and locale fallbacks, and keep query logic consistent.
- [x] Remove proven-unused styling/token definitions; preserve current visual design and themes.
- [ ] Check navigation, gallery filters, grid/index views, lightbox, announcement behavior, keyboard focus and mobile layout.
- [x] Add small, targeted regression tests for publishing/fallback and helpers; select the simplest suitable test approach rather than adding multiple frameworks.
- [x] Fix hardcoded UI strings in both languages and broken or incomplete SEO metadata that is found during review.

Acceptance: no avoidable broken detail routes, missing-field crashes or obvious UI regressions; tests/checks and manual review results recorded.

### 5. Dynamic categories

The existing Category document and Product reference are already extensible. PR #10 added optional creation templates for Jewelry, Furniture and Accessories, bilingual Studio previews, optional gallery sort order and category-neutral public copy. PR #11 added an optional parent reference and a second filter row for populated subcategories of the selected root. Generic categories remain available; no existing IDs or slugs are changed. Categories are created/published by the maintainer only after reviewing the updated Studio. [Editor instructions](../studio/README.md#manage-gallery-categories). The category code is merged; the phase checklist remains pending full content/visual review.

- [ ] Review existing category references and add Jewelry, Furniture and Accessories support without changing existing slugs or IDs.
- [ ] Reuse product-derived category filtering with two-level hierarchy for Jewelry (Stud Earrings, Drop Earrings) and other categories as needed.
- [ ] Show public categories only when they have an eligible published item. Empty/draft-only categories stay usable in Studio but hidden on the website; handle stale or invalid filter selections.
- [ ] Verify first publication, last unpublication, category ordering, hierarchy and BG/EN labels.

Acceptance: current jewelry gallery remains intact; other categories appear automatically only when populated. No empty public category pages.

### 6. Secure inquiries and Contact

Approved direction: Resend, Cloudflare Turnstile and Vercel WAF without a new database or npm dependency. Use the existing Gmail as the private recipient during local testing; defer domain purchase and final branding. PR #12 added the shared Contact flow and API, off by default. Keep the form disabled during SSR/hydration until the router has the selected piece. The Turnstile widget initializes after its script loads. Production sending and real-provider/WAF verification remain separate steps, as described in [setup and activation](INQUIRIES.md).

- [ ] Add a clear, accessible item inquiry action from the detail page and a dedicated Contact page.
- [ ] Reuse one submission path for general and item-specific inquiries. Resolve published item context server-side.
- [x] Agree on email delivery and abuse controls before adding services or subscriptions.
- [ ] Implement bounded server-side validation, fixed server recipient, verified sender, safe rendering, shared/durable rate limiting, spam/bot protection, duplicate handling, accessible feedback and privacy guidance. Keep secrets server-side; no file upload or public CMS message storage by default.
- [ ] Test malformed inputs, unknown/unpublished items, abuse limits, and provider errors without sending production messages unexpectedly.

Acceptance: visitors can send an inquiry reliably and safely; no checkout, account system or paid service added without approval. External configuration documented and tested in a safe environment.

### 7. Homepage content and launch readiness

Approved visual direction: evolve the existing editorial minimalism with a full-width split hero, artwork-led photography, balanced selected pieces and concise localized copy. Keep the existing theme tokens, typography, optional promotional banner and published catalog. The first design PR focuses on the hero and selected pieces using existing catalog images; no Sanity schema changes, new dependencies or fabricated artwork. The hero remains the newest piece as a temporary fallback; the selected grid shows both pieces when the catalog contains two, all three when it contains three, and up to three other pieces when the catalog grows. With zero or one piece, hide the duplicate/empty selection section. Use an alternate image when repeating the hero in a small grid where possible. The owner asked for a larger hero caption aligned to the image edge. PR #15 fixed that caption and added a single optional Homepage document for the hero title, description, piece, editorial image and up to three ordered selected pieces. No settings publication is required to preserve the existing homepage. PR #16 added localized optional brand/process story content to that same document and a contact invitation gated by existing inquiry configuration. PR #17 added automatically derived navigation for populated categories, shareable filters, a responsive editorial grid with persistent labels and the existing index view. The detail-page follow-up consolidates photography into one interactive, uncropped image stage, a thumbnail selector and an accessible full-screen viewer; it improves labeled piece information and the inquiry action using the existing server configuration. No new CMS fields or routes are required.

- [ ] Extend the current editorial homepage with selected pieces, craftsmanship/brand story and a contact invitation; use original content and hide optional empty sections.
- [ ] Add minimal Sanity fields only for approved content needs; retain optional promotional banner and dynamic category visibility.
- [x] Implement shared localized SEO metadata, social previews, canonical/alternate URLs, robots and published catalog sitemap. See [SEO setup](SEO.md).
- [x] Reduce page payloads and unnecessary prefetch; prioritize responsive leading images. See [performance comparison](PERFORMANCE.md).
- [ ] Review numbered gallery pagination with representative published models, including filters, direct links, keyboard/focus, small screen layout and both languages.
- [ ] Review accessibility improvements (mobile dialog, keyboard/focus, form contrast and status feedback) and complete the [WCAG 2.2 AA review checklist](ACCESSIBILITY.md).
- [ ] Review final optimization PR: self-host the original licensed fonts, initialize the promotion in static HTML, cap detail prebuild to the first gallery page; verify 120-piece synthetic catalog results and real photos in the preview.
- [ ] Measure and improve real mobile/desktop Core Web Vitals; confirm any changes with repeatable before/after checks. See [performance plan](PERFORMANCE.md).
- [ ] Review the optional locale-specific SEO override and image alt enhancements; correct existing bilingual content in Studio (see [content checklist](SEO.md#content-checklist-in-sanity)), then verify SEO on the approved production domain.
- [ ] Review the EUR-only catalog price field, previous EUR fallback and Studio editing workflow. Review locale-formatted optional EUR price on detail pages in both languages. Keep existing BGN records untouched; defer multi-currency pricing and conversion to an approved payment integration. No checkout or other commerce infrastructure. See [price setup](../studio/README.md#edit-product-prices-eur-only).
- [ ] Review the public-site security headers and [launch checklist](LAUNCH.md); verify actual provider plans, domain, hosting, email authentication, account security, backup and privacy requirements. Keep inquiry sending disabled until owner-approved activation. Agree on analytics only if needed.
- [x] Minimize inquiry fields (email and message required, name optional) and prepare independently gated bilingual gallery [Terms of Use](TERMS.md). Do not publish draft text or selling terms.
- [ ] Finalize the [bilingual privacy draft and provider inventory](PRIVACY.md), including real controller/contact, retention, storage and transfer decisions. Publish both languages through a separate reviewed PR; live inquiry configuration refuses to enable without a published notice.
- [ ] Perform final production-readiness review with the owner before deployment.

Acceptance: complete bilingual portfolio and inquiry experience; content is manageable from Sanity; no placeholder products or copy.

### 8. Newsletter (preparation approved)

- [x] Record the email-only newsletter scope, consent language, security boundaries and candidate Resend workflow in [NEWSLETTER.md](NEWSLETTER.md).
- [ ] Approve the specific verification/consent storage design and provider configuration, then implement the accessible optional localized signup section and verified opt-in in a focused PR. No live collection until the updated privacy notice and launch safeguards are approved.
- [ ] Verify unsubscribes, consent evidence, quota, abuse controls and a private owner-reviewed test edition before activating public signup.

## Dependency evaluation snapshot (2026-12-27)

These are audit-time candidates, not an instruction to install indiscriminately. Recheck npm, release notes, peer dependencies and advisories immediately before editing. The actual dependency PR determines the final compatible versions.

| Package | Audited locked version | Audit-time latest / candidate |
| --- | --- | --- |
| Next.js / eslint-config-next | 16.4.6 | 16.5.3 (matching, patched candidate) |
| React / React DOM (root) | 19.0.0 | 19.3.1 |
| Sanity / Vision (root) | 3.88.2 | Remove if confirmed unnecessary |
| Sanity / Vision (Studio) | 6.24.0 | 6.28.2 compatible-major candidate; 7.1.0 latest, separately evaluate |
| next-sanity | 9.10.2 | Remove if no required feature; 13.6.1 latest at audit |
| @sanity/client | 6.29.0 | 8.18.0 candidate, check API compatibility |
| @sanity/image-url | 1.1.0 | 2.2.0 candidate, check API compatibility |
| Tailwind CSS | 3.4.1 | 3.4.19 (stay v3); 4.3.5 latest, defer major |
| tailwind-merge | 3.2.0 | Remove if unused; 2.6.0 if needed with Tailwind 3 |
| TypeScript (root) | 5.8.3 | 5.9.3 candidate; 7.1.2 latest not within current eslint-config-next peer range |
| ESLint (root) | 9.26.0 | 9.39.5 candidate; evaluate v10 only when needed |
| Prettier | 3.5.3 | 3.10.3 candidate |
| Heroicons | 2.2.0 | 2.2.0 (keep) |

References: [Next.js December 2026 security release](https://nextjs.org/blog/december-2026-security-release), [Next.js getStaticPaths](https://nextjs.org/docs/pages/api-reference/functions/get-static-paths), [Next.js JSON-LD](https://nextjs.org/docs/app/guides/json-ld), [Sanity client caching](https://www.sanity.io/docs/nextjs/configure-sanity-client-nextjs), [Sanity v6 to v7](https://www.sanity.io/docs/help/v6-to-v7), [Tailwind v4 upgrade guide](https://tailwindcss.com/docs/upgrade-guide), [tailwind-merge compatibility](https://github.com/dcastil/tailwind-merge), [Node.js release status](https://nodejs.org/en/about/previous-releases).

## Future / not in scope now

Direct purchases and shopping cart, transactional price modeling and legacy-data migration, checkout, payment, stock reservations, accounts, orders and delivery are deferred. Record the need for stable item identity and authoritative server-side transaction data, but do not implement commerce infrastructure now. See [ARCHITECTURE.md](ARCHITECTURE.md).

App Router, Tailwind 4, a monorepo, a component-library framework and extensive test tooling are likewise deferred until a real benefit justifies the cost.
