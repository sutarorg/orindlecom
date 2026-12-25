# Prompt 1 — Visual audit report

Baseline date: 2026-12-24
Branch: `arena/6e3ea8f0-orindlecom`
App: Next.js 16.5.3 / React 19.3.1 / Tailwind 4.3.3 / shadcn (new-york, Radix)

## What was audited

Two real browser passes (headless Chromium via Playwright), each on a full dev
server:

1. **Populated pass** — dev server started with `ORINDLE_FIXTURES=1` (isolated
   test data). Pages: homepage, `/launches`, `/launches/flowline`,
   `/categories/ai-tools`, `/founders/mayaokonkwo`, `/submit`.
   Widths: 1440, 1024, 768, 390, 320. → `artifacts/ui/prompt-01/*.png`,
   `audit.json`.
2. **Empty pass** — normal dev server with fixtures disabled, i.e. exactly what
   a real visitor sees before the backend is connected. Pages: homepage,
   `/launches`, `/categories/ai-tools`, `/founders`, `/guides`, `/submit`.
   Widths: 1440, 390. → `artifacts/ui/prompt-01/empty-states/`.

Structural assertions were measured in-browser (not eyeballed):
`structure-probe.mjs`, `overflow-probe.mjs`, `interaction-audit.mjs`,
`linkcheck.mjs`.

## Acceptance checks and results

| Requirement | Result | Evidence |
| --- | --- | --- |
| Header and footer stay inside the central column | PASS | header/footer width == central column width at every width; both share the central wrapper with the rails as siblings |
| Left/right rails never overlap central content | PASS | `rails:grid-cols-[152px_minmax(0,1fr)_152px]`, central is `minmax(0,1fr)` |
| Exactly 3 Spotlight banners on the homepage, directly below top 3 | PASS | `spotlight=3`, `spotlightAfterTop3=true`; 0 on every other page |
| Mobile sticky sponsor bar below the header | PASS | `mobileBar=block` below 1200px, `none` at ≥1200px |
| Desktop rails only when width allows | PASS | `railLeft/railRight=none` at 1024 and below; `block` at 1200 and 1440 |
| No horizontal overflow at any tested width | PASS | 30/30 populated + 12/12 empty captures report `overflow=false` |
| No console errors / hydration errors / page errors | PASS | 0 after defect fixes (see below) |
| All actions real, wired to typed endpoints | PASS | interaction audit: upvote (signed-out prompt), ad pause/next, mobile drawer, submit crawl + manual fallback |
| No broken internal links | PASS | `linkcheck.mjs` crawled 35 routes from `/`, zero failures |

## Defects found and fixed

1. **Horizontal overflow at 768px on every page** — the header search input was
   visible below `lg` while the nav + account actions were also visible, so the
   header exceeded the viewport. Fixed by moving the inline search to `lg`
   only and tightening nav/header gaps (`xl:px-3`).
2. **Horizontal overflow at 390/320px on the homepage** — the Top-3 rank rows
   were a `md:grid-cols-3` grid whose rows could not shrink below their
   content. Fixed with `min-w-0` on the row and its link.
3. **Header and footer stretched across the ad rails** — the shell rendered
   header/footer outside the central column, violating the mandatory layout
   rule. Fixed by nesting `PublicHeader` + `MobileAdBar` + `main` +
   `PublicFooter` in one central wrapper beside the two rails.
4. **Hydration failure on every page with breadcrumbs** — the breadcrumb
   separator was rendered inside `BreadcrumbItem` (an `<li>`), producing
   nested `<li>` and a client-side hydration mismatch. Fixed by rendering
   separators as direct children of the list.
5. **Spotlight banner overflow at 390px** — long brand copy pushed the banner
   past the viewport. Fixed with `min-w-0` + truncation and a smaller monogram
   at small widths.
6. **Soft-404 on unknown product slugs** — a route-level `loading.tsx` made
   `notFound()` return HTTP 200 in Next 16. Fixed by deleting it and moving
   the loading state inside the page behind `Suspense`. Unknown slugs now
   return a true 404 (`/launches/does-not-exist` → 404, `/founders/nope` →
   404, `/categories/nope` → 404, `/guides/nope` → 404).

## Verification after fixes

- 30 populated screenshots: 0 overflow, 0 console errors, 0 page errors.
- 12 empty-state screenshots: 0 overflow.
- `pnpm typecheck` clean, `pnpm lint` clean (0 errors, 0 warnings).
- `pnpm test:run` — 33/33 component tests pass.
- `pnpm build` — all 48 routes compile.
- Interaction audit — 5/5 flows pass with zero console errors.

## Honest-data verification

- With fixtures disabled, the homepage shows “No launches yet — be the first”,
  the directory shows the no-results empty state, `/founders` and `/guides`
  show honest empty listings, and category counts are all zero (categories with
  zero products are hidden rather than displayed with fake counts).
- `ORINDLE_FIXTURES` is read server-only; the fixture module imports
  `server-only`, so fixture data cannot reach client bundles or normal visitors.
- No rendered public page contains the strings demo / sample / placeholder /
  “coming soon” / “pending review” (the only `placeholder` occurrences in HTML
  are native input attributes).

## Design refinement pass (visual feedback round)

Requested changes and how they were implemented:

- **Hero** — centred layout, “Launch your product. / Get discovered.” headline,
  and an AI-tools strip (ChatGPT, Claude, Gemini, Grok, Perplexity, Copilot,
  Llama, Mistral) using original Lucide icon chips. Caption is “The AI tools
  builders reach for” — deliberately no ranking/traffic claim (UI blueprint
  §6.1 forbids unverifiable ranking assertions). Copy is unit-tested to contain
  no “rank”/“traffic” wording.
- **Spotlight** — the three homepage positions keep the approved pale-cream
  surface and each gains a distinct light editorial tint (butter / peach /
  sage), an icon chip, an inline “Sponsored” pill and a solid Visit button.
  Rotation, pause/next, fixed height and homepage-only placement are unchanged.
- **Categories** — each of the 11 categories has a Lucide icon in a light tinted
  tile; the count badge moved into the tile header.
- **Guides** — new 16:9 thumbnail slot with original SVG editorial covers in the
  warm palette (`public/editorial/`), used by both `/guides` and the homepage
  guides module; a decorative fallback tile renders when no cover exists.
  (An earlier attempt at AI-generated raster covers was discarded: the output
  came back ~89% near-black, which does not match the palette.)
- **Newsletter** — two-panel band: tinted pitch panel with icon + benefit list,
  form panel with consent copy. Success state is a tinted confirmation row.
- **Top 3** — rank rows now use restrained pale-yellow highlight cards
  (UI blueprint §6.1), replacing plain white rows.
- New `--highlight-*` tokens are light warm derivatives of the approved palette,
  documented in `globals.css`; no blue/purple accent was introduced.

Verification after the redesign: 40 populated captures + 12 empty-state
captures report 0 overflow / 0 console errors / 0 page errors; 5/5 interaction
flows pass; `design-probe.mjs` confirms centred hero, 8 AI chips, 9 tinted
category tiles, 3 tinted Spotlight positions, 3 guide covers, 2 newsletter
panels and 3 highlighted Top-3 rows at 1440px and 390px.

## Residual items (not Prompt-1 defects)

- `/advertise`, `/advertise/sidebar`, `/advertise/spotlight`, `/book/*`,
  `/login`, `/signup`, `/about`, `/contact`, `/faq`, `/privacy`, `/terms`,
  `/cookies` are honest interim pages that name the build phase completing
  them. No dead links, no fake actions.
- `/submit` without a connected analyzer falls back to manual entry and says so;
  with a connected backend (Prompt 7) the same stages run the real crawl.
