# Purla Gallery — architecture

Status: agreed direction; changes are implemented incrementally through reviewed PRs. This document distinguishes the audited baseline from the proposed target.

## Product and constraints

Purla is a small, independent artisan portfolio, initially focused on handcrafted leather earrings. Visitors explore work through an editorial homepage, gallery and detail pages. The site should support inquiries about pieces and general contact, with furniture and home accessories added when content exists. It is not currently an e-commerce application.

Keep the monochrome editorial interface, full-width imagery, BG/EN localization, light/dark themes and optional promotional announcement bar. The photographs remain the focal point. Do not add a shopping interface before the owner requests sales functionality.

## Baseline (audit, 2026-12-27)

- Next.js Pages Router, React, TypeScript, Tailwind CSS and CSS variables.
- Routes: home, gallery, gallery item detail, and a read-only announcement API. Shared layout through the existing Pages Router conventions.
- Sanity Content Lake for products, categories, localized content, images and site settings. The separate Studio in `studio/` owns the content schemas.
- Two independently managed Yarn packages and lockfiles. The root currently invokes Studio installation/build via scripts.
- Static generation and ISR (60 seconds) for the public gallery. Detail paths are currently generated with `fallback: false`, which can leave new items without a working page until redeployment.
- Duplicated root/Studio configuration and incompatible versions of Sanity-related dependencies are present; see the [roadmap](ROADMAP.md).

The production host is Vercel. Private hosting/CMS configuration and a successful production build were not verified in the audit.

## Target architecture — minimal changes

```text
Visitor
  |
  v
Next.js (Pages Router, Vercel)
  |                |
  | public reads   | server-side inquiry endpoint
  v                v
Sanity Content     Resend email API
Lake + image CDN
  ^
  | authenticated editing
Sanity Studio (separate app)
```

Retain Pages Router and the existing deployment architecture. There is no demonstrated need for App Router, workspaces/monorepo tooling, a custom backend or additional state management.

### Repository responsibilities

```text
src/
  pages/              Routes, server-side data fetching and API routes
  components/         Shared and page-oriented UI, small reusable UI primitives
  hooks/              Reusable React hooks
  sanity/             Client configuration, GROQ queries and image helpers
  config/             Public brand identity and asset paths
  styles/             Theme tokens, base styles and named component recipes
  types/              Shared TypeScript types (consolidate interfaces here)
  utils/              Small, general-purpose helpers
public/locales/       BG/EN UI translations
studio/schemaTypes/   Authoritative Sanity content schemas
tests/                Focused regression tests when introduced
docs/                 Architecture and roadmap
```

The proposed structure is intentionally close to today's code. Move files only when it improves consistency; do not pre-create empty directories or speculative features.

### CMS and data flow

- Keep Sanity as the source of truth for editorial content and published item information. Preserve IDs, document types, slugs and existing content.
- Confirm that the root Studio entry points are unused before removing them. Keep one authoritative Studio configuration and schema set; do not remove the independently deployed Studio.
- Prefer direct `@sanity/client` and `@sanity/image-url` for current read-only gallery needs if the existing next-sanity integration has no other required use.
- Use shared, parameterized GROQ projections and accurate TS models. Handle missing descriptions, category references, images and translations gracefully.
- Derive public categories from the same eligible published items used by the gallery. Draft-only and empty categories remain editable in Studio but must not appear in public filters or navigation. Hide empty category sections.
- Keep editable category documents with an optional parent reference (at most two levels) and the existing single product reference. The Studio offers only top-level parents and validates against self-links, deeper nesting and reparenting a category with children. Root filters include direct products and products in their subcategories; child filters appear only for the selected root and only when populated. Related items continue to use the exact assigned category. Unresolved or invalid parent relationships fall back to the assigned category. Studio creation templates for Jewelry, Furniture and Accessories prefill new documents without creating or migrating data; the generic category template remains available. The optional nonnegative integer `sortOrder` orders public filters independently of product date and language (missing/invalid = 0, tie = stable category ID). No category-specific routes or migrations are needed. The homepage shows a compact discovery section for multiple populated root categories, or multiple populated children when there is only one root. Links and gallery filters share the stable-ID query parameters `category` and `subcategory`. Filter selection is derived from the URL after hydration (SSR displays the first unfiltered page); shallow links support history, bookmarking and language switching. Invalid or repeated query values safely fall back to the available root/all pieces. See [category setup](../studio/README.md#manage-gallery-categories).
- Detail pages present one responsive image stage with non-cropped photography, optional selectable thumbnails, and a native modal full-screen viewer. The selected image follows modal navigation; single-image pieces omit redundant controls. Use the existing category path helpers for the breadcrumb and current data for labeled materials, dimensions and reference. Inquiry links (home and detail) appear only when the existing server configuration is enabled; the optional catalog price is displayed below the detail title (not on gallery cards); no checkout behavior is added.
- Public catalog reads use the explicit `published` perspective and bypass the Sanity API CDN. ISR remains the rendered-page cache (60 seconds). Detail routes pre-render the first gallery page (12 eligible products in current catalog order, both locales), generate other eligible pages with blocking fallback and return revalidatable 404 responses for missing items. All eligible detail URLs remain in the sitemap. A failed CMS request must throw, not become an empty catalog or a cached 404. Updates become visible through request-driven revalidation, not immediately on publication.
- The small catalog uses one shared GROQ projection and eligibility check for home, gallery, build paths and detail navigation: a unique usable slug, at least one localized nonblank title and at least one valid referenced image. Missing optional fields and categories do not exclude an otherwise eligible item. One complete catalog read per detail regeneration also supplies previous/next/related items; revisit the payload only if the catalog grows substantially. Category filters use stable document IDs and do not display empty categories.
- Keep the promotional banner optional and respect its enabled state, dates and safe links. Static page props include the public announcement snapshot and its evaluation time for matching SSR and hydration. A single periodic refresh and a timer for scheduled transitions update open pages. Inactive banners must leave no empty space; an optional announcement fetch failure must not block catalog pages.
- Keep homepage configuration small and explicit, not a generic page builder. The fixed, optional published `homepageSettings` singleton supplies the hero copy in BG/EN, an optional hero piece or editorial image, and up to three ordered selected-piece references. Resolve weak piece references only against the eligible published catalog; missing, draft-only and incomplete references cannot link to unavailable pieces. With no valid custom selection, use the existing automatic selection. Text overrides fall back to the default UI copy in the current locale. A standalone editorial image has no product caption or product link. If a linked hero becomes ineligible, fall back to the automatic hero. No production seed/migration is required; retain the shared published client and ISR interval. The same document accepts an optional localized story title and plain-text paragraphs plus one optional editorial image. Hide the story when the active locale has no body text; without an eligible image, use a text-only layout. A separate homepage contact invitation uses the existing server-side inquiry configuration and serializes only an availability boolean; it links to Contact without duplicating the form. See [homepage editing](../studio/README.md#manage-the-homepage).

### Brand identity

- Keep the public name and brand asset paths in `src/config/brand.ts`. Both locale dictionaries use the same `{brand}` placeholder; default SEO and UI text follow the configured name. CMS-authored overrides, actual logo artwork, domain/email configuration and the independently deployed Studio remain separate and must be reviewed during an approved rebrand.

### Search and link previews

- A shared PageSEO component defines localized title, description, canonical, reciprocal language alternatives and social preview metadata. Canonical URLs use only the explicitly configured HTTPS production origin; gallery filter/pagination and inquiry query strings do not create independently indexable routes. The sitemap includes all eligible detail URLs, including pieces not on the first gallery page. Site origin is serialized by the existing static props, not derived from browser state.
- Use the localized visible product title/description for automatic search metadata; existing optional manual overrides apply only to the requested language. Product JSON-LD describes visible product content. Preserve existing image alt strings and add an optional Bulgarian alt field; share the same localized description selection across image surfaces and social metadata. No content migration or separate SEO document is needed.
- Preview/local/unconfigured builds use noindex in the head and response header. The root sitemap and robots endpoints reuse the existing published catalog, with short caching and no fabricated modification dates. See [production SEO configuration](SEO.md).

### Performance and page data

- Keep the shared eligible catalog read on the server. Serialize lightweight link/card projections for gallery listings, homepage hero/featured and detail navigation/related pieces. Detail pages retain full current-piece information, and filters still operate on all eligible products. See [measurements and launch verification](PERFORMANCE.md).
- Serve the same licensed DM Sans and Cormorant Garamond font families from versioned local WOFF2 assets without external Google font requests; preload regular faces and preserve CSS tokens. Preserve the existing responsive Sanity/Next image pipeline, prioritize the leading photograph, lazy-load other cards and avoid viewport-prefetching every gallery detail. Paginate the filtered lightweight catalog on the client (12 pieces per page, shared by grid and index); a stable optional page query parameter supports sharing and history, and category links reset to the first page. No additional queries or dependencies are needed. Invalid page parameters fall back to page one; valid pages beyond the available range are clamped. Without JavaScript, the static gallery shows its first unfiltered page. Revisit server-rendered, independently indexable paginated routes and bounded data fetching if the catalog grows substantially. Measure real mobile/desktop traffic before changing encoding or introducing additional performance tooling.

### Styling and presentation

- `theme.css` is the authoritative CSS token source; preserve the active palette and typography.
- `globals.css` owns base styles and accessibility/reduced-motion defaults.
- `components.css` contains named, reusable Tailwind/CSS recipes to avoid repeated long class lists; keep short utilities when appropriate.
- `tailwind.config.ts` maps Tailwind to the current token system. Remove proven-unused legacy token definitions, not active styles.
- Keep Tailwind 3 for now with compatible tooling. Treat Tailwind 4 as a separate visual-regression-tested decision.
- Continue using the existing image optimization, semantic HTML and responsive layouts. Use locale-specific fallbacks and metadata, not language-specific assumptions about currencies.
- Target WCAG 2.2 AA through semantic controls, native dialogs, visible focus, readable control boundaries and accessible localized feedback. Keep the visual theme; reserve full conformance claims until manual and automated launch checks are complete. See [accessibility review](ACCESSIBILITY.md).

### Security and operational guardrails

- The privacy notice is version-controlled rather than CMS-authored legal copy. Both languages, the public controller name/contact and the revision date must be supplied in the approved configuration; otherwise the privacy routes return 404 and the footer, Contact and sitemap omit them. Live inquiry configuration requires the same published notice on the server; safe test mode is unchanged. The draft and actual integration/retention/transfer review are in [PRIVACY.md](PRIVACY.md), not bundled as public text. No private owner or recipient data is embedded. The bilingual gallery Terms of Use use the same accessible static legal layout and validation, with independent approval and no sales terms. See [TERMS.md](TERMS.md). Contact requires only email and message, with optional name (not included in email when absent), and warns against unnecessary/sensitive data. Do not request special categories of data, identity/payment details or attachments; contact is separate from newsletter consent.

- Use public read access for public content only; keep any privileged tokens server-side. Production editing remains authenticated in Studio.
- Keep the image optimizer limited to the required Sanity project/dataset where practical. Validate CMS-provided links and safely serialize structured SEO data.
- The public Next.js application sets a small enforced CSP (no framing or plug-in objects, same-origin base URI and form targets), legacy frame denial, Permissions-Policy for unused camera/microphone/geolocation, existing nosniff/referrer/noindex headers and disables the framework disclosure header. These do not restrict resource loading or replace a full XSS-focused CSP. Keep the separate Studio unaffected; evaluate stricter script/style policies in a dedicated compatibility-tested change to preserve SSG/ISR and Turnstile. Verify actual hosting headers and operator security controls using the [launch checklist](LAUNCH.md).
- Pin a supported runtime/package manager after compatibility checks. Keep installs reproducible using version-controlled lockfiles.
- Keep lint, type checking, relevant tests and builds as simple PR checks. Review production changes and secrets separately.
- Back up original artwork and CMS content before any approved migration. Do not change production data during routine code review.
- Inquiries: a shared Contact page and server-side JSON POST route for general and item-specific inquiries. The server verifies eligible published product identity, input bounds, configured Origin and Turnstile token, and sends plain-text email via Resend with a fixed sender/recipient and opaque idempotency key. Vercel WAF provides shared IP rate limiting when configured; a deployment attestation is mandatory before remote sending. Sending is off by default. Local test sending uses Resend’s restricted onboarding sender; production requires the approved domain, real keys and verified firewall. No file uploads or message storage in the public Sanity dataset. See [setup and activation](INQUIRIES.md).

## Future commerce readiness

A hybrid model may support direct purchase for selected jewelry, inquiries for custom furniture, and display-only pieces.

Prepare only by preserving stable item IDs/slugs, keeping display components independent of actions, maintaining clear server/client boundaries and avoiding category-specific assumptions in core catalog rendering.

The product schema has an optional, nonnegative `priceEur` number (catalog price in EUR major units, at most two decimal places for new edits) independent of language. Retain the old `price` object as a read-only compatibility field: when `priceEur` is missing, the shared catalog reads the existing `price.en` EUR amount, never `price.bg` or any converted BGN amount. Zero is a valid explicit price; invalid nonnumeric/negative values resolve to unavailable. No automatic migration, deletion, or modification of stored legacy values. Studio shows the previous EUR amount for reference only when no new amount exists; the BGN field is hidden and no longer required. See [editing product prices](../studio/README.md#edit-product-prices-eur-only).

The owner approved an optional detail-page price with no checkout. Keep EUR as the single catalog currency for all visitors, including US visitors. Format the normalized amount with `Intl.NumberFormat` using the active route locale directly (currently `bg` or `en`, with the configured default as fallback) and explicit EUR in `getStaticProps`. The formatter accepts any valid locale identifier without a hardcoded language/region mapping and returns the formatted string or null. This makes SSR and hydration use exactly the same price string. Missing/invalid amounts are hidden; zero is displayed. Display uses normal currency precision (two decimal places), without changing the saved amount. Home and gallery cards remain price-free, and do not add structured offer data. Language/number formatting and settlement currency are separate concerns. Defer multi-currency pricing, exchange rates, fees, rounding for transactions and settlement to an approved payment integration. No IP geolocation, currency selector, cookie or additional service is needed.

If online sales are approved, use explicit ISO 4217 currency and integer minor-unit amounts for authoritative transactions; validate prices/availability server-side, ensure SKU/reference-code uniqueness, and choose a trusted commerce/payment provider for transactional state. Sanity remains the content catalog; do not treat a public content dataset as an order or payment database.

Do not add cart state, checkout, payment APIs, auth, inventory reservations or order services now. Choose the simplest implementation when the actual selling model is agreed.

## Newsletter readiness (planned, not enabled)

The owner approved preparation of an optional, email-only newsletter for new pieces and promotions. Keep newsletter consent and contact data separate from inquiries, the public Sanity catalog and future checkout. Prefer confirmed opt-in, a dedicated provider-managed list, minimal private consent metadata, accessible withdrawal and manual owner-controlled campaigns. No live collection or new infrastructure until the approved privacy disclosure, provider and security prerequisites are ready. See [NEWSLETTER.md](NEWSLETTER.md) for the scope, target flow and checks.

## Decisions deferred

- App Router migration, monorepo/workspaces, Tailwind 4, and major framework/tooling migrations without a concrete benefit.
- Exact commerce provider, pricing/inventory model, and checkout requirements.
- Domain/name, production contact email and firewall configuration, privacy notice, and further homepage story/content schema extensions.
- Production changes to Vercel, DNS, access policies and deployment configuration.

See [ROADMAP.md](ROADMAP.md) for scope, sequencing and outstanding validation.
