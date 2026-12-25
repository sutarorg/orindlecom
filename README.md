# ORINDLE

A warm, compact public discovery frontend for independent SaaS and AI products.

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

For browser tests, install Chromium with `npx playwright install chromium` if it is not already available. To regenerate full-page captures, start the dev server on port 3000 and run `node scripts/capture.mjs`. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` when using a custom Chromium executable.

## Scope

- Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui and Lucide React.
- Public homepage, launch directory, canonical leaderboard redirect, product detail, categories, founders and original guides.
- Typed frontend-only service boundaries in `lib/services.ts`; no database, auth, payments, AI crawler or email delivery is connected.
- No fake products, votes, analytics, campaigns or availability. Empty states are deliberate and truthful.
- Exactly 8 Sidebar and 3 homepage-only Spotlight display positions. Campaign allocation is admin-configurable, not a hardcoded split.
- `RESEARCH_NOTES.md` records official-source research, reference limitations and crawler runtime recommendations.
- Original Rocket branding, separate left/right hero illustrations, six distinct 16:9 AI-generated guide illustrations and icons for all 30 categories are bundled or rendered locally.
- `QA_REPORT.md` records screenshot review and verification results; full-page homepage, guide and category captures are generated locally in `artifacts/screenshots/` and ignored by Git.

## Integration handoff

Prompt 07 should replace `publicService` with real server-side adapters. The `ProductStatus` type intentionally permits only `published`, `removed` and `archived`. Product publication and search indexing are separate decisions. Configure Supabase, Dodo merchant approval, Resend and OpenAI before enabling mutations; do not turn unavailable states into fake success responses.
