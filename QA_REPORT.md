# ORINDLE — implementation and visual QA

## Prompt 04 — founder dashboard frontend

- Branch `arena/6527af9f-orindlecom`, based on `4ca0feff20b132e2d27fb37535f18d193f76160b` of `main`. The prompt/session baseline is **25 December 2026 UTC**; the sandbox date independently reported **26 December 2026 UTC**. The founder’s original 24 December baseline and the reference/archive limitations remain recorded in `RESEARCH_NOTES.md`.
- Implemented `/dashboard`, `/dashboard/products`, `/dashboard/products/new` and `/dashboard/products/[id]`, `/dashboard/profile`, `/dashboard/saved`, `/dashboard/bookings`, `/dashboard/advertisements`, `/dashboard/analytics`, `/dashboard/settings` and `/dashboard/notifications`. The purpose-built shell uses a fixed desktop sidebar, collapsible tablet rail and accessible mobile Sheet; there are no public rails, sponsor ticker, Spotlight or public header/footer on dashboard routes. All dashboard routes are `noindex, nofollow`, use `no-referrer` and are absent from the sitemap.
- The overview shows only the six core metrics when no subscription exists, no fabricated activity, useful launch actions and a prominent Launch Product empty state. Product and profile editors preserve local input, validate visibly, expose accessible tab/field labels and offer live previews. Product statuses remain only `published`, `removed` and `archived`; no draft, approval or pending state is presented. Saved removal has an optimistic/rollback boundary, and destructive actions require explicit confirmation. The email, settings, account, campaign, payment and notification boundaries report unavailable rather than claiming a write, upload or email occurred.
- Visual QA: 32 route captures (10 routes at 1440 × 1000, 768 × 1024 and 390 × 844, plus overview/editor at 320 × 720) and three interaction captures (desktop editor validation, mobile navigation and mobile deletion confirmation), under ignored `artifacts/dashboard/`. Reviewed overview desktop/tablet/mobile, editor desktop/mobile, profile desktop, bookings mobile, analytics desktop, mobile navigation and deletion dialog. All captures returned 200, had no horizontal page overflow and no page errors. Reproduce with `LD_LIBRARY_PATH=/tmp/orindle-libs/lib PLAYWRIGHT_CHROMIUM_EXECUTABLE=/tmp/chromium node scripts/capture-dashboard.mjs` while the app is running.
- Automated checks: `npm test` **28/28**; `npm run typecheck`; `npm run lint`; full `npm run test:e2e` **30/30**; dashboard-specific rerun against production **7/7**. Tests cover all routes and breakpoints, no public advertising, noindex/referrer/sitemap, navigation/Sheet/account menu, product/profile validation and preserved forms, local previews, unavailable mutations, deletion confirmation, separate campaign analytics, and 404 for unknown/non-owned product IDs.
- Normal and GitHub Pages builds each passed **75/75**. Browser smoke passed for all 10 dashboard routes in both production and the `/orindlecom` Pages export (20 checks), including ad-free/noindex/no-referrer states, no overflow or page errors, honest product-publication feedback and unknown-product 404. Results are in ignored `artifacts/dashboard/production-smoke.json`; reproduce with `scripts/smoke-dashboard.mjs` against production and static servers. The GitHub Pages export prerenders `/dashboard/products/new`; real owner IDs require a connected server-side adapter and are not seeded.
- Frontend-only boundary: no current user, founder impersonation, product, vote, bookmark, campaign, booking, renewal, transaction, notification or analytics record is fabricated. Public data, auth and advertising work are preserved. Supabase authorization/RLS, session cookies, storage, Dodo webhooks/merchant approval, Resend delivery and the separate crawler runtime remain for Prompt 07. No field Core Web Vitals or universal 500ms full-load claim is made.

## Prompt 03 — authentication frontend (26 December 2026 UTC)

- Branch: `arena/d85f403d-orindlecom`, based on `43de242799982ac89ebbd26739b42b29f4803166` (merge of Prompt 02 PR #4). The screenshot, correct Stackboo ZIP and official documentation were inspected before building; `RESEARCH_NOTES.md` documents the distinct ScrollLaunch archive, reference limitations and date baselines.
- Implemented real App Router routes `/login`, `/signup`, `/forgot-password`, `/reset-password` and `/verify-email`. The public header's desktop and mobile sign-in links now navigate to `/login`; the mobile menu closes. The reserved `/auth/callback` remains 404 and no `/dashboard` route was created. Auth routes are `noindex, nofollow`, are excluded from the sitemap, and never show public ads, rails or ticker.
- Visual QA: 20 full-page route captures at 1440 × 1000 (desktop), 768 × 1024 (tablet), 390 × 844 (mobile) and 320 × 800 (small mobile), plus login validation/unavailable and signup mobile validation states, under ignored `artifacts/auth/`. Reviewed login desktop/small-mobile, signup desktop/mobile/validation, forgot desktop, reset mobile, verification mobile and login unavailable desktop. All 20 route captures returned 200, had no horizontal overflow and no page errors. Reproduce with `LD_LIBRARY_PATH=/tmp/orindle-libs/lib PLAYWRIGHT_CHROMIUM_EXECUTABLE=/tmp/chromium node scripts/capture-auth.mjs` while the dev server is running.
- The original ORINDLE mark, warm `#FFF8DD` canvas, compact white dark-outlined panels, restrained hard shadows and warm yellow CTA are retained. Persistent labels, visible focus, accessible 44px password toggles, inline errors, password strength, separate unchecked newsletter consent and real legal/recovery navigation were tested. The panel is 460px at desktop and adapts to 320px mobile; existing global header/footer remain.
- Automated checks passed: `npm test` (21/21), `npm run lint`, `npm run typecheck`, complete `npm run test:e2e` (23/23), plus a final auth-specific rerun (7/7). The auth tests exercise real navigation, mobile menu closure, safe `next` targets, Enter/Space password visibility, validation, terms/newsletter, generic recovery, no fake redirects/cooldowns/email, reserved callback 404, sitemap exclusion and responsive/ad-free/noindex states.
- Normal `npm run build` and `GITHUB_PAGES=true npm run build` each passed (65/65). Browser smoke tests passed against both the production Next server and the exported GitHub Pages project path: all five routes returned 200, were ad-free/noindex, had no page errors or overflow; header → login → signup → login navigation and honest unavailable submission worked in both. The machine-readable result is `artifacts/auth/production-smoke.json` (ignored).
- Frontend boundary: all mutations explicitly return unavailable and never fake accounts, email delivery, password updates, sessions or redirects. The typed adapter and unit tests map invalid credentials, unverified email/resend, rate limits and expired/invalid recovery to UI states, but provider outcomes are not simulated through public URL flags. Supabase SSR cookies, refresh, authorization, email provider, real reset/verification and `/auth/callback` remain for Prompt 07. Google is omitted because no provider is configured.

## Prompt 02 — advertising and booking (26 December 2026 UTC)

- Branch: `arena/a6bf96ef-orindlecom`, based on `c82f74a178e7ff8246eddea3d5580bbe8a1e5ff9`. The screenshot and correct Stackboo ZIP were inspected before implementation; archive limitations and the 25/26 December date discrepancy are recorded in `RESEARCH_NOTES.md`.
- All seven routes were captured at 1440 × 1000 (desktop), 768 × 1024 (tablet) and 390 × 844 (mobile), 21 full-page route screenshots plus 12 wizard details/preview/review screenshots under `artifacts/advertising/`. The overview, Sidebar and Spotlight detail, booking, success and cancellation captures were reviewed; no overflow or page errors were observed. The captures are reproducible with `LD_LIBRARY_PATH=/tmp/orindle-libs/lib PLAYWRIGHT_CHROMIUM_EXECUTABLE=/tmp/chromium node scripts/capture-advertising.mjs` while the dev server is running.
- Visual evidence: full-width white header/footer, warm canvas and cards, 4+4 Sidebar rails on public information pages, sticky mobile ticker, original diagrams, and no rails/ticker in booking/return pages. The public founder remains “Hey, I'm Tejas 👋” with the T avatar; no Stackboo assets or branding were copied.
- Verification passed: `npm run typecheck`, `npm run lint`, 13/13 unit tests, 16/16 Playwright tests, normal `npm run build` (60/60) and GitHub Pages static export (60/60). Automated checks cover linked routes, exact recurring prices, honest unavailable inventory and checkout, validation, live previews, Spotlight position selection constraints, cancellation/success, focus/hidden-tab pause, reduced motion, next/previous controls and no overflow from 320px through 1920px. The browser return URL is never treated as proof of checkout success.
- Frontend-only boundary: live availability remains a skeleton with explicit unavailable copy; Dodo checkout and dashboard verification are not connected. No campaign, order, subscription, advertiser, availability count, traffic, or testimonial is fabricated.

## Historical Prompt 01 — public frontend (25 December 2026 UTC)

**Branch:** `arena/44f80ee2-orindlecom`

**Base:** `843d3655d6fa3f9276a6708889aff550e7cafc8c` (`main`)

## Reference and implementation comparison

The supplied `Stackboo-Launch-Your-SaaS-or-AI-Product.png` is 1920 × 6661 px and was opened and visually inspected, including crops of the header/hero, board and lower sections. The implementation captures below were opened and reviewed at their actual dimensions. The Stackboo screenshot is a visual reference only; no Stackboo source, logos, mascot, founder likeness, badges, or product assets were copied.

| Feature | Supplied reference | ORINDLE implementation |
| --- | --- | --- |
| Header | White; full width; bottom about y=80 | White; full width; 74px desktop, 64px mobile |
| Rails | 4 left / 4 right; left x≈20–260; right x≈1660 | 4 left / 4 right; 240px rails at 1920px; left x=20, right x=1660 |
| Main column | x≈290–1630; about 1340px | x=288–1632; 1344px at 1920px |
| Hero badge | y≈150 | y=144 at 1920px; shows real UTC launch week 52 and Dec 21–27 |
| Hero headline | y≈220 | y=220 at 1920px; two lines: `Launch your SaaS.` / `Get discovered.` |
| URL form | y≈465 | y=465 at 1920px; 720px wide; validates and returns honest unavailable feedback |
| Board heading | y≈810 | y=810 at 1920px; board starts y≈855 |
| Board contents | 23 reference products; 1 sponsored row | Three honest empty ranks, then exactly 3 consecutive Spotlight house rows; no fake products, votes, or advertisers |
| Lower sections | Six guides, categories, newsletter, founder and full-width footer | Six original guides with distinct 16:9 artwork above titles, descriptions and metadata; 30 icon-bearing category chips; newsletter consent, T avatar, exact heading `Hey, I'm Tejas 👋`, full-width footer |
| Palette | Warm cream canvas, white surfaces, dark outlines and hard shadows | `#FFF8DD` canvas, `#FFFFFF` surfaces, `#FDF3CF` highlight, `#FFEEA2` CTA, `#D0C8AB` border, `#5D594E` secondary and `#171614` outlines |
| Mobile | No supplied mobile reference screenshot | Sticky sponsored ticker, no rails, stacked submission/newsletter, responsive board and footer; no horizontal overflow at 320px or 390px |

The shorter implementation page is deliberate: the supplied reference contains 23 real products, while this checkout has no published product data. The three empty rank positions and three Spotlight house positions are not seeded product records. The ORINDLE Rocket mark is shared by the header, footer, favicon and OG image. The hero uses separate transparent 240 × 320 left and right artwork crops, positioned at the sides behind the content; the original 1600 × 800 source remains bundled (33,026 bytes). All six original guide images are 1280 × 720 (24–38 KB each), displayed full width above the copy. The original newsletter star remains a locally optimized WebP (44,820 bytes); the OG PNG is 1200 × 630 (52,547 bytes).

### Captures

Generated locally with `node scripts/capture.mjs`; the `artifacts/` directory is ignored by Git.

| Capture | Dimensions | Main column | Board top | Spotlight rows | Review |
| --- | --- | --- | --- | --- | --- |
| `home-desktop.png` | 1440 × 3782 | 984px | y≈703 | 3 | Inspected; Rocket mark, flanking hero art and stacked guide thumbnails render without overlap |
| `home-wide.png` | 1920 × 4213 | 1344px | y≈855 | 3 | Inspected; key hero/board geometry aligns with supplied reference |
| `home-mobile.png` | 390 × 5340 | 358px | y≈650 | 3 | Inspected; ticker, stacked controls, flanking art and full-width guide artwork |
| `home-small-mobile.png` | 320 × 5489 | 288px | y≈657 | 3 | Inspected; no clipped controls or horizontal overflow |
| `guides-desktop.png` | 1440 × 1884 | 984px | — | 0 | Six distinct 16:9 thumbnails above titles, descriptions and metadata; responsive two-column cards |
| `guide-detail-desktop.png` | 1440 × 2284 | 984px | — | 0 | Matching 16:9 cover and readable article layout |
| `guides-mobile.png` | 390 × 3186 | 358px | — | 0 | Six single-column cards; artwork, descriptions and metadata remain visible |
| `guide-detail-mobile.png` | 390 × 2633 | 358px | — | 0 | Cover and article fit without horizontal overflow |
| `categories-desktop.png` | 1440 × 2280 | 984px | — | 0 | All 30 categories display distinct Lucide icons |
| `categories-mobile.png` | 390 × 4309 | 358px | — | 0 | All 30 category icons and labels remain visible |

## Automated verification

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm test` — 9/9 passed: slot counts, deterministic/no-duplicate scheduling, fair rotation, placement pools, eligibility, honest empty service data, mutation feedback, website validation and UTC ISO weeks.
- `npm run test:e2e` — 7/7 passed: homepage shell/empty state, Rocket mark and two flanking hero images, search/submission/newsletter feedback, public route rendering and homepage-only Spotlight, hidden scrollbars with working scroll and hero geometry at 320/390/768/1024/1280/1440/1920/2560px, responsive 16:9 guide thumbnails above visible copy, all 30 distinct category icons, and every configured category/guide plus 404s/canonicals/robots/sitemap.
- `npm run build` — passed; 13/13 static pages generated. `/`, `/launches`, `/launches/[slug]`, `/categories/[slug]`, `/founders/[username]`, `/guides/[slug]` and legal routes are server-rendered on demand; supporting public and metadata routes are statically rendered or redirected as appropriate.
- Browser checks exercised search, URL submission, newsletter consent/feedback and mobile navigation behavior. No page errors were observed in the tested flows.

Public routes covered: `/`, `/launches`, `/leaderboards` → `/launches`, `/launches/[slug]` (missing product returns 404), `/categories`, all 30 `/categories/[slug]` routes, `/founders`, `/founders/tejas`, `/guides`, all 6 `/guides/[slug]` routes, `/advertise`, `/pricing`, `/contact`, `/privacy`, `/terms`, `/cookies`, `/robots.txt` and `/sitemap.xml`. Missing category, founder and guide slugs return HTTP 404. A populated product detail page cannot be browser-tested honestly because no real published product exists; the detail UI and typed read/mutation boundaries are implemented without seeding demo data.

## Known boundaries

- At the historical Prompt 01 stage, the requested ZIP and referenced `.webp` were absent from supplied attachments and workspace. Their DOM, Tailwind class inventory, asset filenames and font hashes were **not** independently inspected at that stage; the supplied README's archive description was recorded as a reported limitation. The correct Stackboo ZIP was subsequently supplied and inspected for Prompt 02 as documented above and in `RESEARCH_NOTES.md`. The live Stackboo page was fetched as text; direct Chromium access failed with `ERR_CONNECTION_CLOSED`.
- Frontend-only: no database, authentication, Dodo checkout, crawler, email delivery or production API is connected. Mutation boundaries explicitly return unavailable feedback; no fake success, traffic, campaigns, votes, availability or founder likeness is generated.
- No field analytics are configured. Performance targets remain field p75 LCP ≤2.5s, INP <200ms and CLS <0.1; no universal 500ms full-page loading claim is made. Local interactions are designed to return immediate feedback without waiting on a fake backend.
- Original assets: `public/icon.svg`, `public/og.svg`, `public/og.png`, `public/images/hero-background.webp`, `public/images/hero-left.webp`, `public/images/hero-right.webp`, `public/images/guides/*.webp` and `public/images/orindle-mascot.webp`. The founder avatar is a simple T, not a portrait.
