# ORINDLE — Prompt 08 QA plan

## Scope and safety

- Branch: `arena/c5f72b44-orindlecom`, based on `a54c175fcb48c7a7120d67c9bdace8bb8a9ea6fe` of `main`. The checkout was clean at start. This is an independent audit of the merged Prompt 01–07 application, not a visual redesign.
- System-provided execution date: 25 December 2026 UTC; Prompt 08 baseline: 25 December 2026 UTC; founder baseline: 24 December 2026. The sandbox clock independently reported `2026-12-26 13:23:35 UTC`. These distinct dates are retained and are not silently reconciled.
- Never run synthetic fixtures against production or a public preview. No test credentials were present at audit start. Use an isolated embedded PostgreSQL harness for migrations/RLS and, when explicit test environment variables are provided, a dedicated Supabase project/schema and Dodo test mode only. The default preview must remain empty and honest. No external email is sent without configured, explicitly test-safe credentials.
- Inspect the screenshot and archive before implementation; both were independently checked and the archive is static HTML/images, not runnable source. The eight prompt filenames were listed in the mounted README, but the originals were not mounted or accessible via Drive search. The full Prompt 08 text and historical Prompt 01–07 summaries in `QA_REPORT.md`/`RESEARCH_NOTES.md` are available; missing exact originals are an evidence limitation, not a claim that they were read.

## Ordered execution

1. Audit repository, scripts, routes, Supabase migrations/RLS/storage/queues, API auth/validation, Dodo handlers, crawler/SSRF and environment boundaries; record evidence and non-blocking/external prerequisites.
2. Run baseline formatting/whitespace, ESLint, TypeScript (web and worker), unit, embedded migration/RLS, dependency audit and existing Playwright E2E. Reproduce defects before modifying code; add a regression for every fix.
3. Run a live local Arena preview and a production build. Exercise real navigation, forms, tabs, menus, search, auth, dashboard/admin, checkout preparation and contact in the environment that is actually available; never fabricate successful provider calls.
4. Capture and review public, auth, checkout, dashboard and admin surfaces at 390×844, 768×1024, 1024×768, 1280×800, 1440×900 and 1920×1080. Use full-page captures for long pages and separate route/section/viewport names in `artifacts/visual/`; use `artifacts/test-results/` for machine-readable reports and failures. Final matrix: 95 unique route names (including all 30 categories, six guides and six branded missing states), 570 route captures plus six homepage full-page captures.
5. Run accessibility (axe WCAG 2 A/AA, 2.1 AA and 2.2 AA where supported), keyboard focus/Sheet, reduced motion, contrast, overflow and target-size checks. Record manual limitations honestly.
6. Run security and data integrity tests: RLS and cross-founder/campaign/payment isolation, admin role boundaries, SSRF/redirects/DNS, MIME/size, XSS, origin checks, webhook signature/idempotency and inventory concurrency/cap. Keep all payloads synthetic and isolated.
7. Measure local TTFB, LCP, CLS and interaction timing; inspect JS/image transfer sizes and database/query behavior. Field p75 data is not available without production telemetry; report lab evidence and limitations separately.
8. Fix required failures, rerun affected regressions and the complete available suite, rebuild normal and GitHub Pages modes, and update `BUG_FIX_LOG.md`, `QA_REPORT.md` and `DEPLOYMENT.md` as needed.

## Route and journey matrix

| Area | Routes / acceptance |
| --- | --- |
| Public | `/`, `/launches`, `/leaderboards` (canonical redirect), `/launches/[slug]`, `/categories/[slug]`, `/founders/[username]`, `/guides`, `/guides/[slug]`, `/submit`, `/pricing`, `/advertise`, `/advertise/sidebar`, `/advertise/spotlight`, `/about`, `/contact`, `/faq`, `/privacy`, `/terms`, `/cookies`, `/newsletter/unsubscribe`, `/refunds`, `/categories`, `/founders` |
| Booking/auth | `/book/sidebar`, `/book/spotlight`, `/book/success`, `/book/cancel`; `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `/auth/callback` |
| Founder | `/dashboard`, `/dashboard/products`, `/dashboard/products/[id]`, `/dashboard/profile`, `/dashboard/saved`, `/dashboard/bookings`, `/dashboard/advertisements`, `/dashboard/analytics`, `/dashboard/settings`, `/dashboard/notifications` |
| Admin | `/admin`, `/admin/products`, `/admin/advertisements`, `/admin/campaigns`, `/admin/bookings`, `/admin/orders`, `/admin/subscriptions`, `/admin/users`, `/admin/reports`, `/admin/crawls`, `/admin/seo`, `/admin/settings`, `/admin/audit-logs` |
| API | Enumerate `/api/auth/*`, `/api/products/*`, `/api/comments/*`, `/api/ai/*`, `/api/media/*`, `/api/ads/*`, `/api/billing/*`, `/api/webhooks/dodo`, `/api/contact`, `/api/newsletter/*`, `/api/dashboard/*`, `/api/admin/*`, `/api/categories`, `/api/founders/*`, `/api/launch-cycle`, `/api/analytics/*`; check auth, method, validation and failure boundaries. |
| A | Signup → verification → public URL → crawl progress/extraction/screenshots/logo/pricing provenance → edit → immediate publication → public visibility/edit; no approval state. |
| B | Search/category → detail → vote/remove → bookmark/remove → comment/reply → owner Maker reply → like/report → changelog → related products excluding self. |
| C | Profile username/avatar/bio/links → public profile and changelogs → duplicate/invalid input → private data isolation. |
| D/E | Sidebar $99 / Spotlight $299 → availability → preview → Dodo test checkout → signed initial payment → entitlement and pool isolation → analytics → cancellation, failed renewal, grace, refund/dispute. |
| F/G | Last-slot concurrency; 20 total cap; admin-configurable split; reservation expiry; no client type changes; separate deterministic equal-opportunity pools, 5-second interval, no duplicates/bleed, visibility/click tracking, mobile ticker and motion controls. |
| H/I | Contact/rate limit/spam, notifications/unsubscribe, HTML previews; normal-user admin API/page rejection; product restore/removal, reports, campaign entitlement, audit and no approval queue. |

## Release gate

- **Pass:** all required available checks pass; no known critical/high defects; no fake/demo records in production or preview; no pending-review product states; screenshots reviewed; docs and regressions updated.
- **Blocked/unverified:** any real Supabase, Dodo test checkout, Resend delivery, OpenAI/crawler execution, live DNS/merchant approval or field telemetry that is not configured is explicitly recorded; do not mark launch-ready based on mocks or frontend-only fallbacks.
- Non-blocking limitations and external prerequisites must be listed separately from fixed defects and passing tests.
