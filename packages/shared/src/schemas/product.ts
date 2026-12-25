import { z } from "zod";
import { LISTING_DEFAULTS } from "../constants";

/** How a product charges its customers. `unknown` when not verified. */
export const pricingTypeSchema = z.enum([
  "free",
  "freemium",
  "paid",
  "open_source",
  "contact",
  "unknown",
]);

export type PricingType = z.infer<typeof pricingTypeSchema>;

export const pricingTypeLabels: Record<PricingType, string> = {
  free: "Free",
  freemium: "Freemium",
  paid: "Paid",
  open_source: "Open source",
  contact: "Contact for pricing",
  unknown: "Pricing not listed",
};

/** Public category reference attached to products. */
export const categoryRefSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
});

export type CategoryRef = z.infer<typeof categoryRefSchema>;

/** Public founder reference attached to products. */
export const founderRefSchema = z.object({
  username: z.string().min(1),
  displayName: z.string().min(1),
  avatarUrl: z.string().nullable(),
  isVerifiedMaker: z.boolean(),
});

export type FounderRef = z.infer<typeof founderRefSchema>;

/** Media captured by the crawler or uploaded by the founder. */
export const productMediaSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  alt: z.string(),
  deviceType: z.enum(["desktop", "mobile", "other"]),
  width: z.number().int().positive().nullable(),
  height: z.number().int().positive().nullable(),
  isPrimary: z.boolean(),
});

export type ProductMedia = z.infer<typeof productMediaSchema>;

export const productFeatureSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
});

export type ProductFeature = z.infer<typeof productFeatureSchema>;

/** Product changelog entry (newest first). */
export const changelogEntrySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
  version: z.string().nullable(),
  publishedAt: z.string().min(1), // ISO 8601
});

export type ChangelogEntry = z.infer<typeof changelogEntrySchema>;

/** Row/card representation used in listings. */
export const productListSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string().min(1),
  websiteUrl: z.string().min(1),
  logoUrl: z.string().nullable(),
  category: categoryRefSchema.nullable(),
  tags: z.array(z.string().min(1)),
  pricingType: pricingTypeSchema,
  startingPrice: z.number().nonnegative().nullable(),
  pricingCurrency: z.string().length(3).nullable(),
  upvoteCount: z.number().int().nonnegative(),
  commentCount: z.number().int().nonnegative(),
  /** ISO 8601 publish timestamp. */
  publishedAt: z.string().min(1),
});

export type ProductList = z.infer<typeof productListSchema>;

/** Full public product detail. */
export const productDetailSchema = productListSchema.extend({
  description: z.string().min(1),
  founder: founderRefSchema,
  platforms: z.array(z.string().min(1)),
  pricingUrl: z.string().nullable(),
  socialLinks: z.record(z.string(), z.string()),
  screenshots: z.array(productMediaSchema),
  features: z.array(productFeatureSchema),
  changelog: z.array(changelogEntrySchema),
  /** ISO 8601. */
  createdAt: z.string().min(1),
});

export type ProductDetail = z.infer<typeof productDetailSchema>;

/**
 * Directory query contract. Every filter maps to a shareable URL parameter:
 * /launches?q=&category=&pricing=&platform=&sort=&page=
 */
export const launchesQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  category: z.string().trim().max(100).optional(),
  pricing: pricingTypeSchema.optional(),
  platform: z.string().trim().max(100).optional(),
  /**
   * Sort semantics (defined, real ranking — not decorative):
   * - newest: publishedAt descending
   * - popular: total upvotes descending
   * - trending: upvotes earned within the trailing 7 days, descending
   * - this_week: published within the current ISO week, newest first
   */
  sort: z.enum(["newest", "popular", "trending", "this_week"]).default("newest"),
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce
    .number()
    .int()
    .positive()
    .max(LISTING_DEFAULTS.maxPerPage)
    .default(LISTING_DEFAULTS.perPage),
});

export type LaunchesQuery = z.infer<typeof launchesQuerySchema>;

/** Paginated product list payload. */
export const productListResultSchema = z.object({
  items: z.array(productListSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  perPage: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
});

export type ProductListResult = z.infer<typeof productListResultSchema>;
