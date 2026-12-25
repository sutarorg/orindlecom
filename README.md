# ORINDLE

**Launch. Discover. Grow.** — a SaaS and AI product discovery marketplace.

Monorepo (pnpm workspaces):

| Path | Contents |
| --- | --- |
| `apps/web` | Next.js 16 public site (`@orindle/web`) — public shell, routes, API route handlers, feature services |
| `packages/shared` | `@orindle/shared` — Zod schemas, constants, category taxonomy shared with the future backend |

## Scripts

```bash
pnpm install
pnpm dev        # dev server on :3000 (use --hostname 0.0.0.0 for the preview proxy)
pnpm build
pnpm start
pnpm lint
pnpm typecheck
pnpm test:run   # component tests (Vitest + Testing Library)
```

## Environment

Copy `.env.example` to `.env.local`. Values are consumed by the future backend
(Prompt 7); the frontend reads only:

- `NEXT_PUBLIC_SITE_URL` — canonical origin (defaults to `https://orindle.com`)
- `ORINDLE_FIXTURES` — **test-only gate.** When set to `1` the feature services
  serve in-memory fixture records so isolated visual/interaction runs can
  exercise populated layouts. Never set this for a real visitor-facing run:
  fixture data is fictional and must never be exposed in production.

## Current build state (Prompt 1 of 8)

Public frontend foundation: three-column shell with ad rails, homepage with
top-3 + three Spotlight positions, launch directory, product detail with
comments/changelog/screenshots, category and founder pages, multi-stage submit
flow, pricing, guides, and honest interim pages for routes owned by later
prompts. Data access sits behind feature services that return honest empty
results or `NOT_CONNECTED` until Prompt 7 wires Supabase, the crawler and
payments.

See `docs/research/01-public-website.md` for the pre-build research note and
`artifacts/ui/prompt-01/AUDIT.md` for the visual audit report.
