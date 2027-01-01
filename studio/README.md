# Purla Gallery Studio

Start the local Studio from the repository root:

```bash
yarn --cwd studio dev
```

Open http://localhost:3333. The Studio uses the configured Sanity dataset; do not
publish or delete production documents during development checks.

## Manage gallery categories

Keep existing category documents and product references. There is no category
migration or automatic seeding.

1. In Content → Category, check the existing categories before creating a new one.
   Reuse an existing Jewelry **main** category if present. Do not duplicate existing
   Stud Earrings or Drop Earrings documents or change their slugs.
2. Use the existing generic **Category** creation option or a prefilled template
   (Category — Jewelry, Category — Furniture, Category — Accessories).
   Templates only provide editable starting values:

   | Category | BG title | Suggested slug | Gallery order |
   | --- | --- | --- | ---: |
   | Jewelry | Бижута | jewelry | 10 |
   | Furniture | Мебели | furniture | 20 |
   | Accessories | Аксесоари | accessories | 30 |

3. Review the bilingual title, name and slug, then publish the category when ready.
   For main categories, leave **Parent category** empty. An empty published category
   does not appear on the public website unless one of its subcategories has eligible pieces.
4. To group existing Stud Earrings and Drop Earrings under Jewelry, create or reuse
   and publish the Jewelry main category first. Open each existing earrings category,
   select Jewelry in **Parent category**, and publish the category. Products retain
   their existing category references; no product edits are needed. There are only
   two levels; a category with children cannot become a subcategory.
5. When you have real content, create or edit a Product, choose the category,
   provide its title, unique slug and valid image(s), then publish the product.
   The gallery shows the category in both languages once its first eligible piece
   is available in the published catalog. Removing the last eligible piece removes
   the public filter, while the category remains editable in Studio. Selecting a main
   category shows all its eligible pieces and those of its children. The second row
   only displays subcategories with eligible pieces.

The optional **Gallery order** field is a nonnegative integer. Smaller values
come first within each level; unset or invalid legacy values behave as 0. Ties use the stable category
document ID, so order is consistent in BG/EN and is not affected by the newest item.
Adding the field does not modify existing documents. Adjust existing order values
only if you want to change the order.

The gallery uses request-driven ISR (60-second interval); the first subsequent
visit may still see the previous page while revalidation runs. No extra deployment
is needed for content publication. Deploying updated Studio code is a separate
maintainer-approved step; do not deploy Studio or create production categories
as part of PR checks.


## Manage the homepage

Open **Content → Homepage** in Studio. This is one optional document (fixed ID
`homepageSettings`), not a new product or a page builder. You don't need to create
or publish any settings to keep the current homepage.

- **Hero headline / Hero description:** enter Bulgarian and English copy. Empty
  values use the existing default UI text in the corresponding language.
- **Hero piece:** choose a gallery product to display its first photo and a link
  to its detail page. With no hero piece or custom image, the newest eligible
  published product remains the hero.
- **Hero image:** optionally upload an editorial photo, add alt text and adjust
  its crop/hotspot. If a hero piece is selected, the new photo links to that piece;
  otherwise it is a standalone image without a product caption or link. If a
  previously selected hero piece is unpublished or becomes ineligible, the
  homepage falls back to the automatic hero and hides its linked custom photo.
- **Selected pieces:** select up to three products and drag to reorder. Only
  eligible published products appear, in your order; if none are valid or the
  array is empty, the automatic selection is used.
- **Behind the objects:** write one to three short paragraphs about your
  inspiration, materials or creative process in each language. An optional
  heading overrides the default localized heading. Leave a language's story
  text empty to hide the entire section in that language, even if a photo or
  heading is provided. Add your own photograph with alt text and crop/hotspot
  if desired; without a valid photo, the section uses a text-only layout.

A separate contact invitation appears on the homepage only when the existing
inquiry configuration is enabled. It links to Contact; it does not add a new
form or change the inquiry setup.

The piece references are weak so the homepage does not block unpublishing a
product. Publish the Homepage document when ready. Changes become visible through
the same request-driven ISR as the gallery (60-second interval, first request
may still serve the cached page). Clearing fields or unpublishing the Homepage
document restores the default composition. No new environment variables are
required, and the optional promotional announcement stays in Site settings.
Studio schema deployment remains separate and requires owner approval.

## Content and SEO for a new product

See the [bilingual content checklist](../docs/SEO.md#content-checklist-in-sanity)
for the recommended order and examples. Fill the actual titles, descriptions,
category, photos, and unique reference first. The optional SEO Meta Title and
SEO Meta Description fields are overrides, not required duplicate copy.

The existing image Alt text field is now labeled **Alt text (English)**;
add **Alt text (Bulgarian)** when editing each gallery, thumbnail, hero and
story photo. The previous string and asset references are kept, so previously
published photos remain usable without migration. Bulgarian alt and SEO
length guidance are warnings, not publishing blockers.

## Edit product prices (EUR only)

The optional **Price (EUR)** field (`priceEur`) stores a single catalog amount
in euros, not a price per website language. Enter a nonnegative amount with
up to two decimal places, e.g. 29.90. Leave it empty for a new display-only piece.

Existing products keep their previous EUR values. With the new field blank,
Studio may show **Previous EUR price (read-only)**, which is the existing
`price.en` value. You can copy that amount into the new field and publish, or
leave it as-is; the catalog uses it as a fallback. Once the new field has a
value, the previous amount is hidden. Clearing the new field on an old piece
restores the saved previous EUR amount. If a legacy product has only a BGN
amount, no EUR is inferred; enter the correct EUR amount yourself if needed.

The BGN field is hidden and not validated or used by the catalog. Existing
legacy data is preserved, not converted or deleted. No bulk copying/migration
or publication is required. Review existing EUR amounts before merging the
public detail-price change: both new and fallback EUR prices are displayed on
the detail page, with the current website language’s number formatting and
two decimal places. Pieces without a valid amount show no price. Home and
gallery cards remain price-free. No payment or currency-conversion service
is configured.

Restart the updated local Studio after merging its schema, or deploy a hosted
Studio only when approved. Changes to product documents are normal editorial
publications and use the existing ISR behavior.
