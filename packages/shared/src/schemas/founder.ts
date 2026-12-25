import { z } from "zod";
import { productListSchema } from "./product";

/** Public founder/maker profile — never exposes email, billing or private data. */
export const founderProfileSchema = z.object({
  username: z.string().min(1),
  displayName: z.string().min(1),
  avatarUrl: z.string().nullable(),
  coverUrl: z.string().nullable(),
  bio: z.string().nullable(),
  location: z.string().nullable(),
  websiteUrl: z.string().nullable(),
  socialLinks: z.record(z.string(), z.string()),
  /** Admin-controlled verification; only rendered when the server confirms it. */
  isVerifiedMaker: z.boolean(),
  /** ISO 8601 account creation date. */
  memberSince: z.string().min(1),
  /** Real, server-computed statistics. */
  stats: z.object({
    productCount: z.number().int().nonnegative(),
    totalUpvotes: z.number().int().nonnegative(),
    totalBookmarks: z.number().int().nonnegative(),
  }),
});

export type FounderProfile = z.infer<typeof founderProfileSchema>;

export const founderPublicActivitySchema = z.object({
  type: z.enum(["changelog", "product"]),
  /** ISO 8601 */
  createdAt: z.string().min(1),
  title: z.string().min(1),
  href: z.string().min(1),
});

export type FounderPublicActivity = z.infer<typeof founderPublicActivitySchema>;

export const founderPageSchema = z.object({
  profile: founderProfileSchema,
  products: z.array(productListSchema),
  activity: z.array(founderPublicActivitySchema),
});

export type FounderPage = z.infer<typeof founderPageSchema>;
