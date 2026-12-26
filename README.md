# ORINDLE

A warm, compact public discovery, founder dashboard and internal admin application for independent SaaS and AI products. The Next.js frontend is preserved; Supabase, Dodo, Resend, OpenAI and an independent Chromium worker are wired behind explicit configuration boundaries.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The server binds to `0.0.0.0` for preview environments.

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
npm run db:test
npm run typecheck --workspace=@orindle/crawler-worker
```

For browser tests, install Chromium with `npx playwright install chromium` if it is not already available. To regenerate public captures, start the dev server on port 3000 and run `node scripts/capture.mjs`. Dashboard captures are generated with `node scripts/capture-dashboard.mjs`; `node scripts/smoke-dashboard.mjs` checks production and a local GitHub Pages export. Admin captures use `node scripts/capture-admin.mjs`; `node scripts/smoke-admin.mjs` checks production and a local GitHub Pages export. Supporting captures use `node scripts/capture-supporting.mjs`; `node scripts/smoke-supporting.mjs` checks production and a local Pages export. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` when using a custom Chromium executable.

## GitHub Pages deployment

The `.github/workflows/deploy-pages.yml` workflow builds a static export and deploys it to GitHub Pages from `main`. In repository settings, select **Pages → Build and deployment → Source: GitHub Actions**. The default project URL is `https://sutarorg.github.io/orindlecom/`; the build prefixes routes and assets with `/orindlecom` and disables server-only image optimization.

To test the same export locally:

```bash
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/orindlecom NEXT_PUBLIC_SITE_URL=https://sutarorg.github.io/orindlecom npm run build
```

The generated `apps/web/out/` directory is ignored by Git. GitHub Pages hosts the frontend only; backend integrations require a normal Next.js deployment and separate worker.

## Scope

- Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui and Lucide React.
- Public homepage, launch directory, canonical leaderboard redirect, product detail, categories, founders and original guides; supporting pricing, about, contact, FAQ, privacy, terms, cookies, refunds and newsletter unsubscribe pages.
- Founder dashboard at `/dashboard`: overview, products/editor, profile, saved products, bookings, advertisements, analytics, settings and notifications. Mobile Sheet, tablet collapse and local previews are preserved; configured deployments require a verified session and enforce owner access on the server.
- Internal admin at `/admin`: overview, products, users, reports, advertisements, campaigns, bookings, orders, subscriptions, crawls, SEO, audit logs and settings. Desktop navigation collapses; tablet/mobile use an accessible Sheet. All routes are `noindex, nofollow` and have no public advertising or footer. Configured deployments require a server-verified admin role.
- Browser adapters in `apps/web/lib` call real API handlers when configured; without environment configuration they preserve explicit unavailable states. `apps/web/lib/server` holds service-role operations; `packages/shared` contains browser-safe schemas and security helpers.
- No fake products, votes, analytics, campaigns or availability. Empty states are deliberate and truthful.
- Exactly 8 Sidebar and 3 homepage-only Spotlight display positions; admin inventory uses `LEFT_1–4`, `RIGHT_1–4` and `SPOTLIGHT_1–3`. The 20 active/bookable campaign cap is separate from physical slots. Campaign allocation is admin-configurable, not a hardcoded split; Sidebar is $99/month and Spotlight $299/month per campaign.
- `RESEARCH_NOTES.md` records official-source research, reference limitations and crawler runtime recommendations.
- Original Rocket branding, separate left/right hero illustrations, six distinct 16:9 AI-generated guide illustrations and icons for all 30 categories are bundled or rendered locally.
- `QA_REPORT.md` records screenshot review and verification results; public captures are in `artifacts/screenshots/`, dashboard captures in `artifacts/dashboard/`, admin captures in `artifacts/admin/` and supporting captures in `artifacts/supporting/`, all ignored by Git.

## Integration handoff

See `DEPLOYMENT.md` for environment configuration, migrations, provider prerequisites, worker hosting, rollback and retention. The `ProductStatus` type intentionally permits only `published`, `removed` and `archived`. Product publication and search indexing are separate decisions. Configure Supabase, obtain Dodo merchant approval, verify a Resend sender and configure OpenAI before enabling live mutations; unavailable states never become fake success. The crawler runs independently outside Vercel requests.
