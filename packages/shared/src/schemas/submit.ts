import { z } from "zod";
import { pricingTypeSchema } from "./product";

/**
 * Field provenance (backend blueprint §7.2): the UI must distinguish
 * source-extracted information, AI suggestions and founder input.
 */
export const provenanceSchema = z.enum([
  "source_extracted",
  "ai_generated_from_sources",
  "founder_supplied",
]);

export type Provenance = z.infer<typeof provenanceSchema>;

export const provenanceLabels: Record<Provenance, string> = {
  source_extracted: "Found on website",
  ai_generated_from_sources: "AI suggestion",
  founder_supplied: "Founder supplied",
};

/** Crawl job lifecycle — there is NO manual product review state. */
export const crawlJobStatusSchema = z.enum([
  "queued",
  "running",
  "completed",
  "partial",
  "failed",
  "cancelled",
]);

export type CrawlJobStatus = z.infer<typeof crawlJobStatusSchema>;

/**
 * User-facing crawl steps shown honestly while the backend works.
 * Progress never claims completion before the server says so.
 */
export const crawlStepSchema = z.enum([
  "validating_url",
  "reading_pages",
  "extracting_info",
  "capturing_screenshots",
  "generating_suggestions",
  "preparing_form",
  "complete",
  "failed",
]);

export type CrawlStep = z.infer<typeof crawlStepSchema>;

export const crawlJobSchema = z.object({
  id: z.string().min(1),
  status: crawlJobStatusSchema,
  step: crawlStepSchema,
  /** 0–100, derived from real job state — never a decorative timer. */
  progressPercent: z.number().int().min(0).max(100),
  submittedUrl: z.string().min(1),
  errorCode: z.string().nullable(),
  /** Safe, user-presentable message. */
  errorMessage: z.string().nullable(),
});

export type CrawlJob = z.infer<typeof crawlJobSchema>;

export const analyzeRequestSchema = z.object({
  url: z.string().url(),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;

/** Source URL backing an extracted/AI field. */
export const draftSourceSchema = z.object({
  field: z.string().min(1),
  url: z.string().min(1),
});

export type DraftSource = z.infer<typeof draftSourceSchema>;

/**
 * Prefilled product draft returned when a crawl completes.
 * Unknown pricing stays unknown — never guessed.
 */
export const productDraftSchema = z.object({
  jobId: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  categorySlug: z.string().min(1),
  tags: z.array(z.string().min(1)),
  features: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().min(1),
    }),
  ),
  pricingType: pricingTypeSchema,
  startingPrice: z.number().nonnegative().nullable(),
  pricingCurrency: z.string().length(3).nullable(),
  pricingUrl: z.string().nullable(),
  platforms: z.array(z.string().min(1)),
  socialLinks: z.record(z.string(), z.string()),
  logoUrl: z.string().nullable(),
  screenshots: z.array(
    z.object({
      id: z.string().min(1),
      url: z.string().min(1),
      deviceType: z.enum(["desktop", "mobile", "other"]),
      alt: z.string(),
    }),
  ),
  /** fieldName -> provenance, for every generated field. */
  provenance: z.record(z.string(), provenanceSchema),
  sources: z.array(draftSourceSchema),
});

export type ProductDraft = z.infer<typeof productDraftSchema>;

/**
 * Final publish payload. Publication happens immediately after server
 * validation succeeds — there is no pending_review state, ever.
 */
export const publishProductSchema = z.object({
  websiteUrl: z.string().url(),
  name: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(4).max(120),
  description: z.string().trim().min(20).max(5000),
  categorySlug: z.string().min(1),
  tags: z.array(z.string().trim().min(1).max(40)).max(8),
  features: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(80),
        description: z.string().trim().min(4).max(300),
      }),
    )
    .max(10),
  pricingType: pricingTypeSchema,
  startingPrice: z.number().nonnegative().nullable(),
  pricingCurrency: z.string().length(3).nullable(),
  pricingUrl: z.string().url().nullish(),
  platforms: z.array(z.string().trim().min(1).max(60)).max(12),
  socialLinks: z.record(z.string(), z.string()).default({}),
  logoUrl: z.string().url().nullish(),
  screenshotIds: z.array(z.string()).max(6).default([]),
});

export type PublishProductInput = z.infer<typeof publishProductSchema>;

export const publishResultSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  /** Public URL of the instantly published product. */
  publicUrl: z.string().min(1),
  publishedAt: z.string().min(1),
});

export type PublishResult = z.infer<typeof publishResultSchema>;
