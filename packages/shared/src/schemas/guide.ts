import { z } from "zod";

/** Editorial content block — Prompt 6 owns full editorial policy. */
export const guideBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("heading"), text: z.string().min(1) }),
  z.object({ type: z.literal("paragraph"), text: z.string().min(1) }),
  z.object({ type: z.literal("list"), items: z.array(z.string().min(1)).min(1) }),
  z.object({ type: z.literal("quote"), text: z.string().min(1) }),
]);

export type GuideBlock = z.infer<typeof guideBlockSchema>;

export const guideListSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  authorName: z.string().min(1),
  /** ISO 8601 */
  publishedAt: z.string().min(1),
  readingMinutes: z.number().int().positive(),
  coverImageUrl: z.string().nullable(),
});

export type GuideList = z.infer<typeof guideListSchema>;

export const guideDetailSchema = guideListSchema.extend({
  updatedAt: z.string().nullable(),
  blocks: z.array(guideBlockSchema),
  /** Internal links rendered in the "related" module. */
  relatedLinks: z.array(
    z.object({
      title: z.string().min(1),
      href: z.string().min(1),
    }),
  ),
});

export type GuideDetail = z.infer<typeof guideDetailSchema>;
