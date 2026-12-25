/**
 * ORINDLE site identity and confirmed monetization facts.
 * These values are non-negotiable project facts from the prompt pack.
 */
export const SITE = {
  name: "ORINDLE",
  tagline: "Launch. Discover. Grow.",
  domain: "orindle.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://orindle.com",
  contactEmail: "tejassutar.business@gmail.com",
} as const;

/** Product publishing is free. Advertising is monthly recurring USD. */
export const PRICING = {
  publishing: {
    priceUsd: 0,
    label: "Free",
  },
  sidebar: {
    priceUsd: 99,
    interval: "month",
    label: "Sidebar advertising",
  },
  spotlight: {
    priceUsd: 299,
    interval: "month",
    label: "Spotlight advertising",
  },
} as const;

/**
 * Advertising inventory (backend blueprint §1.2–1.3).
 *
 * There are 11 physical desktop display positions and at most 20 active
 * bookable campaigns platform-wide. The split of the 20-campaign cap between
 * Sidebar and Spotlight is an admin-configurable decision that has NOT been
 * specified — it must never be invented in UI, backend or sales copy.
 */
export const AD_INVENTORY = {
  totalCampaignLimit: 20,
  rotationIntervalMs: 5000,
  leftSlots: ["LEFT_1", "LEFT_2", "LEFT_3", "LEFT_4"],
  rightSlots: ["RIGHT_1", "RIGHT_2", "RIGHT_3", "RIGHT_4"],
  spotlightSlots: ["SPOTLIGHT_1", "SPOTLIGHT_2", "SPOTLIGHT_3"],
} as const;

export const AD_SLOT_CODES = [
  ...AD_INVENTORY.leftSlots,
  ...AD_INVENTORY.rightSlots,
  ...AD_INVENTORY.spotlightSlots,
] as const;

export type AdSlotCode = (typeof AD_SLOT_CODES)[number];

/** Pagination defaults for public listings. */
export const LISTING_DEFAULTS = {
  perPage: 20,
  maxPerPage: 50,
} as const;
