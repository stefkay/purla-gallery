# Technical SEO

The gallery uses the existing Pages Router and 60-second ISR. No new dependencies or changes to item URLs are required. The optional localized image description field is backward-compatible with existing Sanity documents.

## Before launch

Indexing is intentionally disabled until the maintainer selects the public domain. Preview and local deployments are always marked `noindex, nofollow`. This is not access control; continue to use Vercel deployment protection for private previews.

1. Select the final public domain (the stable production Vercel alias is also valid if deliberately chosen).
2. In Vercel → Project → Environment Variables, enable access to system environment variables (`VERCEL_ENV`), and set the existing `NEXT_PUBLIC_SITE_URL` for **Production only**, e.g. `https://your-domain.example`. Use the HTTPS origin, with no path, query, credentials or custom port. Do not set it to a branch/preview URL. Redeploy production only when approved.
3. Verify both language versions return one self-referential canonical, reciprocal `en`, `bg`, `x-default` alternate links, and no `noindex` header or meta tag. English is the default at `/`; Bulgarian at `/bg`. The chosen URL determines language, with no browser-language redirect; the existing language switcher remains available.
4. Open `/robots.txt` and `/sitemap.xml` on the canonical origin. The former advertises the latter. The sitemap lists home, gallery, contact and eligible published detail URLs in both languages; gallery filter/pagination and item-specific contact query parameters are canonicalized to the base page. The sitemap is fetched from the same published catalog and cached at the CDN for 60 seconds; new/removed items propagate without redeploying, subject to caching and crawler schedules. Upstream failures return 503, not an empty successful sitemap.
5. Verify the chosen property in Google Search Console and submit the sitemap. Inspect representative URLs in both languages. A sitemap and metadata help discovery; they do not guarantee indexing or rankings.

When the origin is unset/invalid or the deployment is not Vercel production, pages remain accessible but carry `noindex, nofollow` and omit canonical/alternate links. In these environments the sitemap returns 404, and robots.txt allows requests so crawlers can see noindex. If a previously indexed site is merged without the production origin configured, **search engines may remove its pages from their index**. Configure the intended origin before merging if retaining existing search visibility matters.

## Content checklist in Sanity

### For every Product

| Studio field | What to enter |
| --- | --- |
| Name | Internal label for finding the model in Studio. |
| Title (English / Bulgarian) | A distinct, natural product title including the type of piece and distinguishing material, shape or color. This also supplies the default search title, with the current brand appended. |
| Slug | Generate once from the English title; do not change existing published URLs during content editing. |
| Description (English / Bulgarian) | Real details about the item in one or two readable sentences: material, form, color, finish, and relevant facts. Use both languages. These descriptions also supply the default search summary. |
| Thumbnail (optional) / Images | Clear original photographs. The first gallery image is used if no valid thumbnail is selected. Enter **Alt text (English)** and the new **Alt text (Bulgarian)** on each photo, including the thumbnail. Describe the actual photo, angle, or detail rather than repeating keywords. |
| Category | Assign the most specific existing category (e.g. Jewelry → Stud earrings). Do not duplicate categories. |
| Size / Materials | Accurate values; also mention the key materials in the descriptions in both languages. |
| Product Number | Distinct real reference per design. Check existing references before assigning a value; the current schema validates format, not uniqueness. |
| SEO Meta Title / SEO Meta Description | Optional overrides, at the end of the form. Usually leave both languages blank and let the website use the real title and description. |

Do not add keyword lists, misleading claims, or price/availability/checkout copy for an item that is only on display. A descriptive concise title and summary are useful; character-count warnings in Studio (70 and 170) are editorial guidance, not Google limits or ranking guarantees. The Tags field is not a meta-keywords strategy.

SEO overrides apply only to the current language; missing or whitespace-only overrides fall back to the same-language content. For a missing localized description, the default search description uses the piece title and localized site description. Product JSON-LD uses the actual displayed description, not the custom search summary. The existing display fallback across languages remains for legacy content; enter both translations to keep the gallery fully bilingual.

Image alt text is localized for gallery cards/index, homepage hero/featured/story, detail image viewer controls, and social previews. The legacy `alt` string is unchanged, and the optional `altBg` string is used on BG pages if present. Older images fall back to their existing alt, then to the piece title when available. Thumbnails used only to operate the image selector remain decorative with empty alt; their buttons have descriptive labels. No asset replacement or migration is required.

### Current editorial review (public site, 2027-01-01)

- The blue leather stud earrings and red-and-gold leather stud earrings had identical English custom SEO titles describing red earrings. Both also displayed reference PRL-16. Verify the true unique references and correct the titles. Suggested titles: **Blue leather bar stud earrings** / **Сини кожени обеци с винт** and **Red and gold leather bar stud earrings** / **Кожени обеци с винт в червено и златно**. Clear both SEO override fields in both languages unless a different accurate search summary is intentional.
- Both Bulgarian product pages had English meta descriptions and image descriptions. Verify whether the values are copied into BG or missing; fill the actual localized visible description, clear the overrides, and add Bulgarian alt text. Avoid unsupported environmental or material claims; describe the actual materials and finish.
- Homepage had sample hero description and sample story in both languages. Clear the hero description to use the default introduction, or add true bilingual copy. Clear the story if not yet written (the section disappears).
- The homepage hero photo's existing English alt mentioned drop earrings although the linked piece was the blue stud earrings. Verify the selected hero photo matches the linked piece and that its alt describes the actual photograph. Fix the text or the selected photo/reference as appropriate.

After this inspection, the owner reported correcting the description and product reference. Recheck the published output rather than treating those observations as still current.
- Homepage and story image alt fields now also support Bulgarian in the same way as product photos.

### Publishing workflow

After merging the schema update, restart the local Studio from the updated branch (`yarn --cwd studio dev`); deploy the Studio separately only if/when approved. Open each Product or Homepage document, review the fields and Publish. There is no migration or need to re-upload photos. ISR updates on requests after the existing interval; the first request can still see the earlier version. Check the actual EN and BG detail pages and browser page titles afterwards.

Home, Gallery and Contact retain their localized site metadata. Product pages retain accurate Product JSON-LD; no fake offers, review scores, availability or checkout data are generated. Google product-rich-result eligibility requires actual qualifying offer/review/rating data, which the current gallery does not provide. Commerce SEO is a separate future step.

References: [Google title links](https://developers.google.com/search/docs/appearance/title-link), [search snippets](https://developers.google.com/search/docs/appearance/snippet), [image SEO](https://developers.google.com/search/docs/appearance/google-images), [Google localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions), [canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [product snippets](https://developers.google.com/search/docs/appearance/structured-data/product-snippet), [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables).
