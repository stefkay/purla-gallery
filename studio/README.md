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
