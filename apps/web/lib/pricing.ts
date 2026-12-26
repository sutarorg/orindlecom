import type { PlacementType } from "@/lib/types";

/** Shared frontend configuration; Prompt 07 should source these values from the server. */
export const ORINDLE_PRICING = {
  currency: "USD",
  billingPeriod: "month",
  productListing: 0,
  sidebar: 99,
  spotlight: 299,
} as const;

export function formatAdvertisingPrice(type: PlacementType): string {
  return `$${ORINDLE_PRICING[type]}`;
}

export function advertisingPriceLabel(type: PlacementType): string {
  return `${formatAdvertisingPrice(type)} USD / month`;
}
