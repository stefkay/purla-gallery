# Performance checks

Keep the image-led design and existing ISR. Optimize measured problems before adding pagination, changing the image pipeline, or introducing monitoring subscriptions.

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

## Launch verification checklist

After the owner adds representative actual content and approves the production URL:

1. Run PageSpeed Insights or Chrome Lighthouse mobile and desktop on Home, Gallery and a multi-photo detail. Compare repeated cold runs under consistent conditions (not a single score). Inspect LCP image discovery, image transfer sizes, JS/data transfers, layout shifts (especially the optional announcement), and interactivity. 
2. In Chrome DevTools Network, disable cache and reload the gallery. Check the first card and other image priorities, responsive candidate sizes at representative viewport widths/DPRs, and that scrolling alone does not fetch every detail's JSON. Test a click/hover, filters, index mode, both locales and the lightbox.
3. Review photo sharpness on a real phone and a high-DPR desktop. Do not lower quality or change crop merely to improve a lab score.
4. Use the Core Web Vitals thresholds as goals (LCP ≤ 2.5 seconds, CLS ≤ 0.1, INP ≤ 200 ms at the 75th percentile when enough real-user field data exists). Lighthouse lab diagnostics are useful, but they are not field INP or a guarantee of SEO performance.

References: [Next.js image](https://nextjs.org/docs/pages/api-reference/components/image), [Next.js Link prefetch](https://nextjs.org/docs/pages/api-reference/components/link#prefetch), [Optimizing LCP](https://web.dev/articles/optimize-lcp), [Web Vitals](https://web.dev/articles/vitals).
