/**
 * ORINDLE site configuration — single source of truth for brand identity.
 * Values are non-negotiable project facts from the prompt pack.
 *
 * Category taxonomy lives in @orindle/shared (packages/shared/src/categories.ts)
 * and is re-exported here for convenience — never duplicated.
 */
export {
  categories,
  categorySlugs,
  categorySchema,
  isCategorySlug,
  getCategoryBySlug,
} from "@orindle/shared";

export type { Category, CategorySlug } from "@orindle/shared";

export const siteConfig = {
  name: "ORINDLE",
  tagline: "Launch. Discover. Grow.",
  domain: "orindle.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://orindle.com",
  description:
    "ORINDLE is a SaaS and AI product discovery marketplace. Founders publish products free and instantly after automated validation; visitors discover, compare and support useful products.",
  contactEmail: "tejassutar.business@gmail.com",
  nav: [
    { title: "Launches", href: "/launches" },
    { title: "Categories", href: "/categories" },
    { title: "Advertise", href: "/advertise" },
    { title: "Pricing", href: "/pricing" },
    { title: "Guides", href: "/guides" },
  ],
  launchCta: { title: "Launch now", href: "/submit" },
} as const;

/** Confirmed monetization — product publishing is free; advertising is monthly. */
export const pricingConfig = {
  publishing: {
    priceUsd: 0,
    label: "Free",
    blurb: "Publish your product free. Instant after automated validation.",
  },
  sidebar: {
    priceUsd: 99,
    interval: "month" as const,
    label: "Sidebar advertising",
    blurb: "Eight desktop side-rail positions plus the mobile sponsor bar.",
  },
  spotlight: {
    priceUsd: 299,
    interval: "month" as const,
    label: "Spotlight advertising",
    blurb: "Three horizontal homepage banners directly below the top three launches.",
  },
} as const;

/**
 * Advertising inventory facts (backend blueprint §1.2–1.3).
 * The sidebar/spotlight split of the 20-campaign cap is intentionally NOT
 * defined here — it is an admin-configurable decision that must not be invented.
 */
export const advertisingConfig = {
  totalCampaignLimit: 20,
  rotationIntervalMs: 5000,
  leftSlots: ["LEFT_1", "LEFT_2", "LEFT_3", "LEFT_4"],
  rightSlots: ["RIGHT_1", "RIGHT_2", "RIGHT_3", "RIGHT_4"],
  spotlightSlots: ["SPOTLIGHT_1", "SPOTLIGHT_2", "SPOTLIGHT_3"],
} as const;
