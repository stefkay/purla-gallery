# Performance checks

Keep the image-led design and existing ISR. Optimize measured problems before introducing server-side pagination, changing the image pipeline, or introducing monitoring subscriptions.

## Initial optimization

- The server still fetches the shared eligible published catalog. Only the data the page needs is serialized to the browser: link summaries, one selected photo per card (including Sanity crop/hotspot), category and materials. The current item detail keeps its complete photo set and metadata; homepage hero/featured selection is unchanged.
- The first gallery card is eager with high fetch priority; other cards remain lazy. Home and detail already preload their principal image; add a high priority hint. Gallery sizes account for the minimum gutters and grid gaps, without changing layout, image quality settings, or Sanity image transforms.
- Disable viewport prefetch for gallery/related card links and index rows; Next.js Pages Router still prefetches on hover and links remain client-side navigable. This reduces speculative requests at the cost of potentially more latency on a first click without hover.
- Preconnect to the Google Fonts file origin, keeping the existing font faces and fallback. Font self-hosting and alternate image-CDN strategies are deferred until measured.

## Baseline and verification (2026-12-30)

Read-only inspection of the public production gallery showed two eligible pieces, six photo records in the initial catalog JSON, and lazy loading on the first card. Applying the new projection to that same public catalog JSON reduced the uncompressed serialized product array from 5,186 to 1,911 bytes (63%); this is a projection comparison, not a live after-deployment measurement.

A reproducible local comparison used the same synthetic 24-piece catalog (five photos per piece plus optional thumbnails) in two production-mode builds:

| Page (EN) | Before: `__NEXT_DATA__` bytes | After: `__NEXT_DATA__` bytes | Reduction |
| --- | ---: | ---: | ---: |
| Home | 12,071 | 2,752 | 77% |
| Gallery | 66,934 | 12,790 | 81% |
| Typical detail | 14,576 | 4,730 | 68% |
| Contact | 3,797 | 3,797 | 0% |

These are uncompressed embedded JSON sizes, not page transfer or Core Web Vitals. The same fixture's compressed EN gallery HTML was 7,199 vs 5,625 bytes (gzip, ~22% smaller). Both languages retained the same rendered text, photo identities, image alt text and link destinations; the current piece retained all five detail images. SSR output confirmed eager/high for only the first gallery card and lazy for the remaining 23. The browser's actual requests also depend on viewport, DPR, cache and network. No production CMS changes were made.

PageSpeed Insights' public API returned a quota error during this comparison, and the local Chromium executable was unavailable; no Lighthouse scores or runtime LCP/CLS/INP improvements are claimed. The real-CMS local Next.js build could not resolve the Sanity API host, while both synthetic builds succeeded.

## Gallery pagination

Once a filtered result has more than 12 pieces, the gallery renders numbered page links and a visible result range. Grid and index render only the current slice. Available filters and result totals use the full eligible catalog, and the same lightweight card array is still serialized; this limits rendered cards, not the CMS query or JSON payload. Static HTML is always the first, unfiltered page, and URL selections are applied after hydration. The gallery canonical remains unchanged; individual eligible piece URLs are present in the sitemap. If the catalog later warrants independently indexable pages or reduced transfer size, review [Google's pagination guidance](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading) and server-side rendering/data pagination together.

## Final optimization (2027-01-02)

- Replace runtime Google Fonts calls with versioned local WOFF2 assets, including original OFL notices and source references. Preserve DM Sans and Cormorant Garamond, existing weights, and Cyrillic coverage/fallbacks. Only the regular DM Sans and locale-appropriate Cormorant subset are preloaded (34 KB and 58–67 KB respectively); other subsets and italic styles remain demand-loaded. Versioned font URLs are cached immutably. This removes two external font origins, not a measured LCP or CLS improvement; verify font rendering in both languages before release.
- Include the optional published announcement snapshot and server evaluation time in static props. The initial visible promotion is present in HTML and hydration uses the same snapshot. Refresh open pages each minute and wake at scheduled visibility changes rather than rendering a timer every second. If a static snapshot is stale, a promotion changes after rendering, or its validity expires before hydration, the banner can still change height; no fixed blank reserved space is introduced. An optional promotion fetch failure does not block the rest of the catalog.
- Build only the first gallery page of detail routes (12 pieces × 2 locales); all older eligible pieces remain accessible on first request via the existing blocking ISR fallback and are included in the sitemap. This bounds the number of build-time full-catalog detail queries at the cost of a cold first request for a non-prebuilt detail. The gallery still serializes lightweight cards for all items so filters remain correct; no new dependencies or CMS changes.

### Local verification

Production-mode build with 120 synthetic published pieces, four populated category assignments spanning three root categories, and five photos per piece: generated 24 localized product detail paths (rather than 240 all-path prebuilds), 38 static paths total. HTTP checks confirmed Home, Gallery, Contact and a non-prebuilt detail in both locales respond 200; each gallery renders 12 cards from 120 serialized lightweight records; all 240 localized product URLs are in the sitemap; an unknown detail is 404. The active promotion is present in initial HTML in both locales and a newly generated detail with an inactive promotion has no banner. The API returns null when there is no announcement. The WOFF2 asset returns 200 with an immutable cache header. Unit tests cover scheduling, safe links, bounded prebuild, larger-catalog filtering/pagination, local fonts and security-header preservation. Local browser rendering and field CWV were not verified; full visual checks and live Sanity builds remain review/launch checks. No real CMS data, production settings, keys or paid services were modified.

Estimated gallery data for this fixture: approximately 75 KB for uncompressed embedded Next data including 120 card records; re-evaluate server data pagination only if real content/traffic makes this a demonstrated bottleneck.

## Launch verification checklist

After the owner adds representative actual content and approves the production URL:

1. Run PageSpeed Insights or Chrome Lighthouse mobile and desktop on Home, Gallery and a multi-photo detail. Compare repeated cold runs under consistent conditions (not a single score). Inspect LCP image discovery, image transfer sizes, JS/data transfers, layout shifts (especially the optional announcement), and interactivity. 
2. In Chrome DevTools Network, disable cache and reload the gallery. Check the first card and other image priorities, responsive candidate sizes at representative viewport widths/DPRs, and that scrolling alone does not fetch every detail's JSON. Test a click/hover, filters, pagination (with at least 13 eligible pieces), index mode, both locales and the lightbox. Verify page links, focus after navigation, back/forward, direct page URLs and filter changes.
3. Review photo sharpness on a real phone and a high-DPR desktop. Do not lower quality or change crop merely to improve a lab score.
4. Use the Core Web Vitals thresholds as goals (LCP ≤ 2.5 seconds, CLS ≤ 0.1, INP ≤ 200 ms at the 75th percentile when enough real-user field data exists). Lighthouse lab diagnostics are useful, but they are not field INP or a guarantee of SEO performance.

References: [Next.js image](https://nextjs.org/docs/pages/api-reference/components/image), [Next.js Link prefetch](https://nextjs.org/docs/pages/api-reference/components/link#prefetch), [Optimizing LCP](https://web.dev/articles/optimize-lcp), [Web Vitals](https://web.dev/articles/vitals).
