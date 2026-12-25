# Prompt 1 research note — Public website frontend

**Date checked:** 24 December 2026
**Scope:** ORINDLE public website pages (Prompt 1 of 8), frontend only.
**Purpose:** Record sources actually opened before implementation, patterns adopted, patterns rejected, responsive observations, and unresolved questions.

---

## 1. Sources reviewed (opened during this session)

### Reference material supplied by the owner
| Source | How reviewed | Notes |
| --- | --- | --- |
| `ScrollLaunch-Launch-Your-Product-Rank-on-Google-AI-.png` | Full screenshot inspected | Homepage hierarchy: dark slim header, hero with search, weekly leaderboard rows, "Recently launched" card grid, "Most upvoted launches", FAQ accordion, large black CTA band, oversized wordmark footer. |
| `Stackboo-Launch-Your-SaaS-or-AI-Product.png` | Full screenshot inspected | Three-column shell: left/right yellow "Ad $99" rails, central column with header/hero/stats/weekly board/guides/category pills/newsletter/founder/footer. |
| `orindle-ui-ux-design-blueprint.md` | Read in full | Source of truth for tokens, shell, components, page specs. |
| `orindle-backend-blueprint.md` | Read in full | Source of truth for data model, API map, 11 slots / 20 campaign cap, rotation rules. |
| `orindle-seo-blueprint.md` | Read in full | URL architecture, indexation matrix, metadata and link-policy rules. |
| `README.md` (prompt pack) | Read in full | Non-negotiable project facts and research baseline. |

### Live product references
| URL | What was studied |
| --- | --- |
| https://www.scrolllaunch.com/ (chunks 1–2 of homepage) | Leaderboard row anatomy (rank, logo, name, premium badge, tagline, review/comment counts, category chips), sponsored center insert after top 3, weekly countdown strip, section ordering, footer link groups. |
| https://www.scrolllaunch.com/products | Directory layout: top-3 mini cards, "Filter the archive" with Category/Platform/Pricing facets, product count, result rows with upvotes + comment counts + pricing badge. |
| https://www.scrolllaunch.com/products/launchpact | Product detail anatomy: logo/name/tagline, launch status, added date, categories, website + pricing line, visit CTA, cover image, About, key features, screenshots gallery, overview/problem/solution, FAQ, comments. |
| https://stackboo.com/ (both chunks) | Hero + "last 30 days" stats strip, weekly board ordering, spotlight banner slot under top 3, Guides link list, category pill cloud with counts, newsletter block, founder block, footer columns, "As featured in" row. |
| https://stackboo.com/advertise (serves the pricing/advertising page) | Advertising offers, honest-stats disclaimers, "Fair rules" (sponsored labels, rank never for sale), booking steps, FAQ. Confirms paid placements must be labeled and must not affect ranking. |

### Official documentation (current as checked)
| URL | What was confirmed |
| --- | --- |
| https://nextjs.org/docs/app/api-reference/functions/generate-metadata | `generateMetadata` params are Promises in Next 15/16; streaming metadata for non-bot agents; `metadataBase` required for relative canonicals; static `metadata` export only in Server Components. |
| https://nextjs.org/docs/app/getting-started/metadata-and-og-images | Metadata merge is shallow; `title.template` applies to child segments only. |
| https://nextjs.org/docs/app/getting-started/fonts (updated 15 Dec 2026) | `next/font` self-hosts fonts, no runtime third-party requests; Geist available via `next/font/google`; variable fonts recommended. |
| https://nextjs.org/docs/app/api-reference/components/image | `width`/`height` (or `fill`) required to reserve space; `loading="lazy"` default below fold; `priority`/`preload` for LCP; alt rules for decorative vs informative images. |
| https://tailwindcss.com/docs/responsive-design | Mobile-first breakpoints (sm 640 / md 768 / lg 1024 / xl 1280 / 2xl 1536), `max-*` variants for ranges, custom `--breakpoint-*` theme keys (must use rem). |
| https://ui.shadcn.com/docs/theming | Semantic token pairs (`background`/`foreground`, `primary`/`primary-foreground`, …), radius scale derived from `--radius`, add custom tokens under `:root` + `@theme inline`. Current style key `base-nova`, Tailwind v4, OKLCH values. |
| https://ui.shadcn.com/docs/installation/manual + shadcn CLI research (shadcn 4.x, Dec 2026) | New projects default to **Base UI** base since July 2026; Radix fully supported via `-b radix`. Tailwind v4 has no `tailwind.config`; tokens live in CSS. `shadcn` package, not deprecated `shadcn-ui`. |
| https://www.w3.org/TR/WCAG22/ and https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/ | WCAG 2.2 current edition 12 Dec 2024. AA adds 2.4.11 Focus Not Obscured (Minimum), 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum ≥24×24 CSS px with exceptions). |
| https://vercel.com/font and https://www.npmjs.com/package/geist (v1.10.0) | `geist` npm package exports `GeistSans` (`geist/font/sans`) and `GeistMono` (`geist/font/mono`) as `next/font`-based instances with CSS variables `--font-geist-sans` / `--font-geist-mono`; SIL OFL licensed. |
| Next.js 16 / React 19 / Tailwind v4 ecosystem research (search, Dec 2026) | create-next-app defaults: TS, Tailwind, App Router, Turbopack, `@/*` alias. React 19 passes `ref` as a prop (no `forwardRef` in new shadcn components). |

### Google Drive Stackboo source ZIP
No accessible link was supplied in this session's attachments, and the pack README states the ZIP was not embedded. **The archive was not inspected.** All Stackboo understanding comes from the supplied screenshot and the live public pages listed above. No third-party code, assets, or branding will be copied.

---

## 2. Patterns adopted

1. **Three-column public shell** (Stackboo): left ad rail + central website (header/content/footer) + right ad rail, CSS Grid with `minmax(0, 1fr)` central column; rails collapse below 1200px to a sticky compact sponsor bar. Header/footer never stretch across rails.
2. **Product-led density** (ScrollLaunch): ranked launch rows with rank number, logo, name, one-line tagline, category chips, upvote count — rows are compact, bordered, white-on-cream.
3. **Hero with direct action**: concise value proposition + URL/search input + primary submit CTA (both references do this; ORINDLE copy is original: "Launch your product. Get discovered." direction from the UI blueprint).
4. **Top-3 pale-yellow highlight cards** + exactly three horizontal Spotlight positions directly beneath them (ORINDLE-specific; Stackboo's single banner slot is the conceptual reference but ORINDLE requires three).
5. **Section ordering on homepage**: hero → (stats only if real) → top 3 → spotlights → weekly/latest list with filters → categories → guides → newsletter → mission → footer.
6. **Category pill cloud** with real counts derived from actual data (Stackboo); counts must come from the API, never hardcoded.
7. **Honest advertising rules** (Stackboo pricing page): visible "Sponsored" labels, `rel="sponsored"` links, ads never change rank, no invented availability or impression promises.
8. **Product detail structure** (ScrollLaunch product page): breadcrumb, identity block, action row (visit/upvote/bookmark/share/report), gallery, about, features, pricing/platforms, changelog, discussion, similar products, founder link.
9. **Faceted directory** (ScrollLaunch /products): search + category/pricing/platform filters + sort + shareable URL state + result count from real data.
10. **Empty states as first-class UI**: both references handle "no results" gracefully; ORINDLE has zero seed data, so every data section needs polished empty/loading/error states.
11. **Semantic token theming** (shadcn): map ORINDLE warm palette onto `background`, `card`, `primary`, `accent`, `muted`, `border`, etc., Tailwind v4 `@theme inline` pattern.
12. **Geist Sans + Geist Mono** self-hosted through the `geist` npm package (blueprint requirement; avoids runtime Google Fonts requests).

## 3. Patterns rejected

| Rejected | Reason |
| --- | --- |
| ScrollLaunch dark header + dark sections | ORINDLE palette is warm off-white/white/near-black; no dark theme in Prompt 1. |
| ScrollLaunch review stars / rating scores | ORINDLE has no review system in scope; showing ratings would be fabricated. |
| ScrollLaunch "Premium" paid-ranking badges | ORINDLE ads are placement-based (rails/spotlight), never mixed into organic rank. |
| Stackboo $29/$6.99 one-time launch fees, fast track queue, directory-submission upsell | ORINDLE: publishing is free and instant; only Sidebar $99/mo and Spotlight $299/mo advertising. |
| Stackboo fabricated countdown pressure ("Next launch in 3d") as a conversion device | No fake timers/scarcity; a truthful weekly-board countdown may be added later only if backed by real schedule data (deferred — not in Prompt 1). |
| Fake platform statistics strips (visitors/page views) | No real analytics connected → omit the stats section entirely instead of showing numbers. |
| Copying logos, illustrations, exact copy, pixel layouts | IP boundary from the prompt pack; original ORINDLE implementation only. |
| Runtime Google Fonts CSS import | Blueprint: load via `next/font`/local assets only. |
| Absolute-positioned columns / device-specific pixel layouts | Grid + fluid `minmax()` + mobile-first breakpoints. |

## 4. Responsive observations

- **Breakpoints used:** Tailwind defaults (640/768/1024/1280/1536) plus a custom `rails` breakpoint at **1200px** (`--breakpoint-rails: 1200rem`→ defined in rem: `75rem`) where side rails appear. Below it, the sticky sponsor bar shows; central content stays single-column and readable.
- **Central column:** `minmax(0, 1fr)` prevents grid blowout; reading measure capped (~1120px) so long descriptions stay legible.
- **Ad rails:** fixed-but-fluid width ~150px each; four stacked cards per side with reserved aspect/height so rotation never shifts layout.
- **Mobile:** header collapses to compact brand + search + menu Sheet; sticky sponsored bar directly below header with stable height; spotlight banners stay horizontal below top 3; touch targets ≥44px for primary controls (exceeds WCAG 2.2 AA 24px floor).
- **Tablet 768–1199:** central-only column with sponsor bar; no horizontal overflow — grids switch to 2→1 columns.
- **Narrow 320–390:** hero type steps down (display 44→32px), buttons full-width where needed, category pills wrap, ad rail absent.
- **Sticky behavior:** header sticky inside central column; sponsor bar sticky below header; `scroll-padding-top` planned to keep focus not obscured (WCAG 2.4.11) under sticky chrome.

## 5. Unresolved questions (carried forward)

1. **Sidebar/Spotlight campaign capacity split** of the 20-campaign cap is unspecified (backend blueprint forbids inventing it). Prompt 1 UI must not display inventory counts or a split; availability rendering waits for admin configuration (Prompt 7).
2. **Real ORINDLE founder bio/photo** for the homepage mission section: only the contact address (`tejassutar.business@gmail.com`) is supplied, so Prompt 1 ships a platform-mission section with a contact link, not a personal story. Owner can supply copy later.
3. **Trending semantics:** Prompt 1 defines trending as upvotes within a trailing 7-day window (documented in the API contract). If the owner wants a different window, Prompt 7 changes one constant.
4. **Google Drive Stackboo ZIP** was not accessible; if the owner provides an accessible link, later prompts may inspect it for layout research only (never copy).
5. **Editorial guides:** none exist yet; `/guides` ships with an honest empty listing. Prompt 6 owns editorial policy and initial content.
6. **Auth/advertising/booking/legal routes from later prompts:** Prompt 1 creates minimal honest shells for `/login`, `/signup`, `/advertise*`, `/book/*`, `/about`, `/contact`, `/faq`, `/privacy`, `/terms`, `/cookies` so the header/footer/pricing have no dead links; Prompts 2, 3 and 6 replace/complete them.
7. **Performance budget:** no 0.5s blanket promise; Prompt 1 optimizes (server components, reserved media dimensions, self-hosted fonts) and Prompt 8 defines measurable acceptance budgets.

## 6. Implementation decisions derived from research

- Monorepo per backend blueprint: pnpm workspace with `apps/web` + `packages/shared` (shared Zod schemas/constants from day one so Prompt 7 does not rewrite contracts).
- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4 (CSS-first theme), shadcn/ui (Radix base for maximum component maturity and ecosystem compatibility), Lucide React, `geist` npm font package, Zod for contract validation.
- All data access behind `features/*` service modules calling `/api/**` route handlers that return the `{ data, error, meta }` envelope. Prompt 1 handlers return honest empty/unavailable results (no database yet); Prompt 7 swaps in Supabase-backed implementations without touching UI.
- Test fixtures for visual/component tests are gated server-side behind `ORINDLE_FIXTURES=1` and only used in isolated test runs; the normal preview/production build never exposes them.
