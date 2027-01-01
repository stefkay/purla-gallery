# Purla Gallery

A bilingual (English/Bulgarian), image-led portfolio for handmade artisan items. The current gallery is not a checkout or e-commerce system.

## Stack

- Next.js Pages Router, React, TypeScript, Tailwind CSS and Heroicons.
- Sanity Content Lake and image CDN, accessed through the Sanity client and image URL builder.
- A separate Sanity Studio in `studio/`, with its own package manifest and lockfile.
- ESLint and Prettier.

See [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md) and [contributor instructions](AGENTS.md).

## Setup

Use Node.js 24 LTS (see `.nvmrc`) and Yarn Classic 1.22.22. With Corepack installed, `corepack enable` enables the pinned package manager. Alternatively install Yarn Classic 1.22.22 directly.

```bash
git clone https://github.com/stefkay/purla-gallery.git
cd purla-gallery
yarn install --frozen-lockfile
cp env.local.template .env.local
```

In `.env.local`, configure the Sanity project ID and dataset used by your gallery. These public identifiers must match the Studio configuration. Optional variables are the Sanity API version and the site's canonical origin. Do not put credentials in any `NEXT_PUBLIC_` variable. The public dataset must be readable for static page generation.

### Gallery development and checks

```bash
yarn dev           # http://localhost:3000
yarn lint
yarn typecheck
yarn test          # catalog and inquiry regression tests; no CMS connection needed
yarn build
yarn start         # serve the production build
```

The web build and its dependency install no longer install or build Sanity Studio implicitly. The gallery build reads published Sanity content; it does not write to the dataset.

### Inquiries and contact

Sending is disabled unless explicitly configured. See [inquiry setup](docs/INQUIRIES.md) for localhost testing with your Gmail, Resend, Turnstile and the required Vercel firewall rule before production activation. No private credentials are required by the PR checks.

### Brand identity

The public display name, light/dark logo paths and favicon are in [`src/config/brand.ts`](src/config/brand.ts). Set `BRAND.name` to change the default public name across both languages, the footer, logo alt text, page titles, Open Graph and structured data. Locale messages use `{brand}` and are resolved when the dictionaries are loaded.

A rebrand also requires replacing the logo artwork (both themes and favicon), reviewing any manually authored Sanity text/SEO overrides and the separate Studio display title (`studio/sanity.config.ts`). Domain/canonical configuration, mail sender, CMS project and item slugs are independent; do not rename or migrate those automatically.

### Search and launch

Start with the [production launch checklist](docs/LAUNCH.md) for security, domain, accounts, backup and go-live decisions. See [technical SEO](docs/SEO.md) for indexing setup: only a configured Vercel production origin is indexable; preview and local builds remain noindex. See also the [performance checks](docs/PERFORMANCE.md).

### Studio development and checks

```bash
yarn install-studio           # frozen installation of studio/yarn.lock
yarn --cwd studio dev         # http://localhost:3333
yarn --cwd studio lint
yarn --cwd studio typecheck
yarn build:studio             # separate Studio build
```

Use the Studio to manage content. The root application does not embed a Studio route. Do not run Studio deployment or mutate production records during code review. See the [category setup guide](studio/README.md#manage-gallery-categories) for adding Jewelry, Furniture, Accessories or a new category.

## Deployment

- Deploy the gallery to Vercel using Node.js 24, the root Yarn lockfile and `yarn build`. Provide the same public Sanity environment variables in the build environment. The image optimizer accepts images only from that project's dataset.
- The independent Studio can be deployed separately using `yarn --cwd studio deploy` after maintainer approval. Its schema and deployment configuration are not part of the gallery build.
- The **Web checks** PR workflow installs the root lockfile, lints, typechecks, runs regression tests and builds using the public Sanity identifiers from `studio/sanity.config.ts`. PR checks are read-only and must not require private deployment or CMS credentials. The **Studio checks** workflow independently installs, lints, typechecks and builds `studio/` when its files or runtime/workflow configuration change. Its build sets `PURLA_STUDIO_CHECK_BUILD=1` only for the CI bundle so that it checks the locked runtime without CDN auto-updates. Normal development and deployment keep the existing auto-update default; CI never deploys Studio.

Dependabot checks the root package, `studio/` and GitHub Actions weekly and opens reviewable version-update PRs, grouping closely coupled dependencies such as Next.js/its ESLint config, React/React DOM, and Sanity/Vision. Review compatibility and security advisories before merging; no automatic merging is configured.

## Project structure

```text
public/locales/     BG/EN translations and static assets
src/pages/          Pages Router and API routes
src/components/     Shared and page-oriented UI
src/sanity/         Web client, queries and image helpers
src/styles/         CSS tokens, base and component styles
src/types/          Shared types
studio/             Independent Sanity Studio and schema types
docs/               Architecture and roadmap
```

## License

MIT — see [LICENSE](LICENSE).
