# Purla Gallery — contributor instructions

## Product direction

Purla is a bilingual (BG/EN), image-led portfolio for handmade jewelry. Furniture and accessories may follow. The immediate business goal is to enable discovery and direct inquiries, not to operate a full online store.

A future hybrid gallery/shop is possible, but do not implement commerce infrastructure until a dedicated feature is approved.

Read [the architecture](docs/ARCHITECTURE.md) and [the roadmap](docs/ROADMAP.md) before significant changes. Update those documents when a decision or milestone changes.

## Working principles

- Keep it simple: KISS and YAGNI. Solve the current requirement; avoid speculative interfaces, services, abstractions and framework migrations.
- Prefer the existing conventions, components and dependencies before introducing new ones.
- Preserve the existing visual identity, URLs, published Sanity documents, bilingual behavior and light/dark themes unless a change is approved.
- Keep changes small, focused and reviewable. Do not mix feature work with unrelated formatting or cleanup.
- Use clear TypeScript types that reflect actual CMS data, including optional and nullable values. Avoid unnecessary casts and duplicate models.
- Keep CMS operations, presentation and user interactions separate where helpful, without inventing layers just for architectural purity.
- Use CSS design tokens and existing named component styles. Keep small utility classes where they improve readability.
- Prefer dependency removal to upgrading an unused package. Upgrade compatible groups together, check peer dependencies and advisories, and update the appropriate lockfile. Do not blindly install latest majors or force incompatible resolutions.
- Keep public gallery reads restricted to eligible published content. Never rely on client-side controls for authorization, item identity, prices, recipients, or other sensitive decisions.
- Never commit secrets, user messages, or production credentials. Avoid exposing server-only configuration and logging personal data.
- Prefer accessible semantic HTML and responsive images; preserve keyboard navigation, focus states and reduced-motion behavior.

## Git and review workflow

1. Discuss the scope and any consequential design, data, dependency or architecture decisions with the maintainer.
2. Start a dedicated branch from the current main branch.
3. Make the smallest complete change, with relevant checks and clear commits.
4. Open a pull request targeting main. Include the reason for the change, key files, checks run, risks, and any required manual configuration or migration.
5. Wait for the maintainer to review and approve. Address feedback on the same branch where practical.

Do not push directly to main, merge a PR, deploy to production, or modify live Sanity data without explicit approval for that action. Do not enable billing, external services or migrations without agreement. Normal automated preview checks on a PR are expected; do not treat them as production approval.

## Verification

- Use the repository's existing Yarn lockfiles and scripts. Check the README and both package manifests for current commands; the roadmap describes proposed changes, not necessarily available scripts.
- For functional changes, run the relevant lint, type check, tests and build when available. Check the Studio independently if its code or dependencies change.
- For user-facing changes, check mobile/desktop, BG/EN and light/dark behavior as relevant.
- For CMS changes, preserve existing document IDs and slugs and test publishing/unpublishing without writing to production during development.
- For documentation-only changes, review links, consistency and the PR diff. Do not imply a build or test was run if it was not.
- Report skipped or blocked checks honestly; do not bypass failing quality gates to claim success.

## Scope boundaries

Do not introduce a monorepo migration, App Router migration, global state library, component-library framework, custom backend, cart, checkout, payment provider, user accounts or order database unless a concrete, approved need justifies it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
