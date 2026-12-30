# Technical SEO

The gallery uses the existing Pages Router and 60-second ISR. No new dependencies, CMS fields or changes to item URLs are required.

## Before launch

Indexing is intentionally disabled until the maintainer selects the public domain. Preview and local deployments are always marked `noindex, nofollow`. This is not access control; continue to use Vercel deployment protection for private previews.

1. Select the final public domain (the stable production Vercel alias is also valid if deliberately chosen).
2. In Vercel → Project → Environment Variables, enable access to system environment variables (`VERCEL_ENV`), and set the existing `NEXT_PUBLIC_SITE_URL` for **Production only**, e.g. `https://your-domain.example`. Use the HTTPS origin, with no path, query, credentials or custom port. Do not set it to a branch/preview URL. Redeploy production only when approved.
3. Verify both language versions return one self-referential canonical, reciprocal `en`, `bg`, `x-default` alternate links, and no `noindex` header or meta tag. English is the default at `/`; Bulgarian at `/bg`. The chosen URL determines language, with no browser-language redirect; the existing language switcher remains available.
4. Open `/robots.txt` and `/sitemap.xml` on the canonical origin. The former advertises the latter. The sitemap lists home, gallery, contact and eligible published detail URLs in both languages; query filters and item-specific contact query parameters are canonicalized to the base page. The sitemap is fetched from the same published catalog and cached at the CDN for 60 seconds; new/removed items propagate without redeploying, subject to caching and crawler schedules. Upstream failures return 503, not an empty successful sitemap.
5. Verify the chosen property in Google Search Console and submit the sitemap. Inspect representative URLs in both languages. A sitemap and metadata help discovery; they do not guarantee indexing or rankings.

When the origin is unset/invalid or the deployment is not Vercel production, pages remain accessible but carry `noindex, nofollow` and omit canonical/alternate links. In these environments the sitemap returns 404, and robots.txt allows requests so crawlers can see noindex. If a previously indexed site is merged without the production origin configured, **search engines may remove its pages from their index**. Configure the intended origin before merging if retaining existing search visibility matters.

## Content checklist

- Enter a distinct, descriptive title and real description in both BG and EN for each piece. Keep the existing unique slug stable.
- Fill category/subcategory, real materials and dimensions; add descriptive image alt text. Publish only finished items.
- Optional existing Meta title and Meta description fields override the localized item metadata. Leave them empty if the title and description are sufficient.
- Home and Gallery use their own localized metadata and existing photography for link previews. Contact uses its localized introduction. Product pages retain accurate Product JSON-LD; no fake offers, review scores, availability or checkout data are generated. Google product-rich-result eligibility requires actual qualifying offer/review/rating data, which the current gallery does not provide. Commerce SEO is a separate future step.

References: [Google localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions), [canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [product snippets](https://developers.google.com/search/docs/appearance/structured-data/product-snippet), [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables).
