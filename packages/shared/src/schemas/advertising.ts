import { z } from "zod";
import { AD_INVENTORY } from "../constants";

export const adPlacementTypeSchema = z.enum(["sidebar", "spotlight"]);
export type AdPlacementType = z.infer<typeof adPlacementTypeSchema>;

/**
 * Paid creative as served in ad surfaces. Every rendered instance must be
 * labelled "Sponsored"; destination links use rel="sponsored nofollow".
 */
export const adCreativeSchema = z.object({
  id: z.string().min(1),
  placementType: adPlacementTypeSchema,
  brandName: z.string().min(1),
  headline: z.string().min(1),
  description: z.string().min(1),
  destinationUrl: z.string().min(1),
  logoUrl: z.string().nullable(),
});

export type AdCreative = z.infer<typeof adCreativeSchema>;

/**
 * Rotation schedule served to the client for a short period.
 * `intervalMs` is always AD_INVENTORY.rotationIntervalMs (5000).
 * Sidebar and Spotlight pools are always separate — never mixed.
 * An empty pool means unsold inventory: the UI renders the house
 * "Advertise here" card, never a fabricated advertiser.
 */
export const rotationScheduleSchema = z.object({
  intervalMs: z.literal(AD_INVENTORY.rotationIntervalMs),
  sidebar: z.array(adCreativeSchema),
  spotlight: z.array(adCreativeSchema),
  /** ISO 8601 — when this schedule should be refreshed. */
  expiresAt: z.string().min(1),
});

export type RotationSchedule = z.infer<typeof rotationScheduleSchema>;

/** Homepage spotlight payload: exactly three positions, homepage only. */
export const spotlightPositionsSchema = z.object({
  positions: z.tuple([
    adCreativeSchema.nullable(),
    adCreativeSchema.nullable(),
    adCreativeSchema.nullable(),
  ]),
});

export type SpotlightPositions = z.infer<typeof spotlightPositionsSchema>;
