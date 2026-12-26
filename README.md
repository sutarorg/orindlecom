# ORINDLE

A warm, compact public discovery, founder dashboard and internal admin frontend for independent SaaS and AI products.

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
```

For browser tests, install Chromium with `npx playwright install chromium` if it is not already available. To regenerate public captures, start the dev server on port 3000 and run `node scripts/capture.mjs`. Dashboard captures are generated with `node scripts/capture-dashboard.mjs`; `node scripts/smoke-dashboard.mjs` checks production and a local GitHub Pages export. Admin captures use `node scripts/capture-admin.mjs`; `node scripts/smoke-admin.mjs` checks production and a local GitHub Pages export. Supporting captures use `node scripts/capture-supporting.mjs`; `node scripts/smoke-supporting.mjs` checks production and a local Pages export. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` when using a custom Chromium executable.

## GitHub Pages deployment

The `.github/workflows/deploy-pages.yml` workflow builds a static export and deploys it to GitHub Pages from `main`. In repository settings, select **Pages → Build and deployment → Source: GitHub Actions**. The default project URL is `https://sutarorg.github.io/orindlecom/`; the build prefixes routes and assets with `/orindlecom` and disables server-only image optimization.

To test the same export locally:

```bash
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/orindlecom NEXT_PUBLIC_SITE_URL=https://sutarorg.github.io/orindlecom npm run build
```

The generated `out/` directory is ignored by Git. GitHub Pages hosts the frontend only; backend integrations remain disconnected.

## Scope

- Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui and Lucide React.
- Public homepage, launch directory, canonical leaderboard redirect, product detail, categories, founders and original guides; supporting pricing, about, contact, FAQ, privacy, terms, cookies, refunds and newsletter unsubscribe pages.
- Private-style founder dashboard at `/dashboard`: overview, products/editor, profile, saved products, bookings, advertisements, analytics, settings and notifications. The mobile Sheet, tablet collapse, local previews and explicit unavailable mutations are frontend-only; no current founder is impersonated.
- Internal admin at `/admin`: overview, products, users, reports, advertisements, campaigns, bookings, orders, subscriptions, crawls, SEO, audit logs and settings. Desktop navigation collapses; tablet/mobile use an accessible Sheet. All routes are `noindex, nofollow` and have no public advertising or footer. Frontend access is not authorization.
- Typed frontend-only service boundaries in `lib/services.ts`, `lib/support-service.ts`, `lib/auth-service.ts`, `lib/dashboard-service.ts` and `lib/admin-service.ts`; no database, auth, payments, AI crawler or email delivery is connected.
- No fake products, votes, analytics, campaigns or availability. Empty states are deliberate and truthful.
- Exactly 8 Sidebar and 3 homepage-only Spotlight display positions; admin inventory uses `LEFT_1–4`, `RIGHT_1–4` and `SPOTLIGHT_1–3`. The 20 active/bookable campaign cap is separate from physical slots. Campaign allocation is admin-configurable, not a hardcoded split; Sidebar is $99/month and Spotlight $299/month per campaign.
- `RESEARCH_NOTES.md` records official-source research, reference limitations and crawler runtime recommendations.
- Original Rocket branding, separate left/right hero illustrations, six distinct 16:9 AI-generated guide illustrations and icons for all 30 categories are bundled or rendered locally.
- `QA_REPORT.md` records screenshot review and verification results; public captures are in `artifacts/screenshots/`, dashboard captures in `artifacts/dashboard/`, admin captures in `artifacts/admin/` and supporting captures in `artifacts/supporting/`, all ignored by Git.

## Integration handoff

Prompt 07 should replace `publicService`, `supportService`, `dashboardService` and `adminService` with real server-side adapters and enforce admin authorization, RLS and audit records. The `ProductStatus` type intentionally permits only `published`, `removed` and `archived`. Product publication and search indexing are separate decisions. Configure Supabase, Dodo merchant approval, Resend and OpenAI before enabling mutations; do not turn unavailable states into fake success responses. The crawler must run outside ordinary Vercel requests; managed Browserbase plus a small queue consumer is the smallest reliable option researched.
