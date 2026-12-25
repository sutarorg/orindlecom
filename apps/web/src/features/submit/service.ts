import "server-only";

import type {
  AnalyzeRequest,
  CrawlJob,
  ProductDraft,
  PublishProductInput,
  PublishResult,
} from "@orindle/shared";
import { isCategorySlug } from "@orindle/shared";

import { fixturesEnabled } from "@/lib/fixtures";
import { NOT_CONNECTED_MESSAGES, ServiceError, notConnected } from "@/lib/service-error";
import { API_ERROR_CODES } from "@orindle/shared";

/**
 * AI submission pipeline service (Prompt 1 contract).
 *
 * Without a backend, analysis honestly reports NOT_CONNECTED so the UI can
 * fall back to manual entry — crawling is never pretended. Fixture runs
 * (isolated tests only) simulate a completed crawl so the full review flow
 * can be exercised end to end.
 *
 * Prompt 7 implements: crawl job queue → Playwright worker → OpenAI
 * structured output → Zod validation, plus instant publication after server
 * validation. There is no manual approval state anywhere in this pipeline.
 */

const FIXTURE_JOB_ID = "fixture-crawl-job";

function fixtureJob(status: CrawlJob["status"], step: CrawlJob["step"], percent: number): CrawlJob {
  return {
    id: FIXTURE_JOB_ID,
    status,
    step,
    progressPercent: percent,
    submittedUrl: "https://example.com/new-product",
    errorCode: null,
    errorMessage: null,
  };
}

export async function startAnalysis(request: AnalyzeRequest): Promise<CrawlJob> {
  if (!fixturesEnabled()) {
    throw notConnected(NOT_CONNECTED_MESSAGES.analyze);
  }
  void request;
  return fixtureJob("completed", "complete", 100);
}

export async function getJob(jobId: string): Promise<CrawlJob | null> {
  if (!fixturesEnabled()) return null;
  if (jobId !== FIXTURE_JOB_ID) return null;
  return fixtureJob("completed", "complete", 100);
}

export async function retryJob(jobId: string): Promise<CrawlJob> {
  const job = await getJob(jobId);
  if (!job) throw new ServiceError(API_ERROR_CODES.NOT_FOUND, "Crawl job not found.");
  return job;
}

export async function getDraft(jobId: string): Promise<ProductDraft | null> {
  if (!fixturesEnabled()) return null;
  if (jobId !== FIXTURE_JOB_ID) return null;
  return {
    jobId,
    name: "Example Product",
    tagline: "A clear one-line promise for your product",
    description:
      "This prefilled description demonstrates the review step of the submission flow. Every field can be edited before publishing, and each value is labelled with where it came from.",
    categorySlug: "productivity",
    tags: ["workflow", "teams"],
    features: [
      {
        title: "Works where you work",
        description: "Integrates with the tools your team already uses daily.",
      },
      {
        title: "Setup in minutes",
        description: "Connect an account and get value from the first session.",
      },
    ],
    pricingType: "freemium",
    startingPrice: null,
    pricingCurrency: null,
    pricingUrl: null,
    platforms: ["Web"],
    socialLinks: {},
    logoUrl: null,
    screenshots: [],
    provenance: {
      name: "source_extracted",
      tagline: "ai_generated_from_sources",
      description: "ai_generated_from_sources",
      categorySlug: "ai_generated_from_sources",
      tags: "ai_generated_from_sources",
      features: "ai_generated_from_sources",
      pricingType: "source_extracted",
      platforms: "source_extracted",
    },
    sources: [{ field: "name", url: "https://example.com/new-product" }],
  };
}

export async function publishProduct(
  input: PublishProductInput,
): Promise<PublishResult> {
  if (!fixturesEnabled()) {
    throw notConnected(NOT_CONNECTED_MESSAGES.publish);
  }
  if (!isCategorySlug(input.categorySlug)) {
    throw new ServiceError(
      API_ERROR_CODES.VALIDATION_ERROR,
      "Choose a category from the approved list.",
    );
  }
  const slug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return {
    id: `fixture-${slug}`,
    slug,
    publicUrl: `/launches/${slug}`,
    publishedAt: new Date().toISOString(),
  };
}
