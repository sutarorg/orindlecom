import { z } from "zod";

/**
 * Approved category taxonomy (backend blueprint §4.2).
 * AI may only select from this list; it must not create categories.
 * `description` is unique editorial copy per category — never a template.
 */
export const categories = [
  {
    slug: "ai-tools",
    name: "AI Tools",
    description:
      "Software that applies machine learning to real work: writing, research, analysis, media and automation. Browse products here when you want capabilities that adapt to your input instead of following fixed rules.",
  },
  {
    slug: "marketing",
    name: "Marketing",
    description:
      "Tools for reaching and converting an audience — campaigns, SEO, email, social scheduling, attribution and creative production. Made for teams and solo founders who need measurable growth without a large agency.",
  },
  {
    slug: "productivity",
    name: "Productivity",
    description:
      "Applications that help individuals and teams plan, focus and ship: task managers, note systems, calendars, automation and collaboration utilities that remove friction from everyday work.",
  },
  {
    slug: "developer-tools",
    name: "Developer Tools",
    description:
      "Infrastructure and workflow products built by and for engineers: APIs, testing, deployment, monitoring, code quality and the small utilities that make shipping software faster and safer.",
  },
  {
    slug: "design",
    name: "Design",
    description:
      "Tools for creating interfaces, illustrations, brand assets and design systems — from prototyping and handoff to generative visuals and typography, serving designers and the teams who work with them.",
  },
  {
    slug: "analytics",
    name: "Analytics",
    description:
      "Products that turn raw behaviour and business data into decisions: product analytics, dashboards, reporting, experimentation and privacy-conscious measurement for web and mobile.",
  },
  {
    slug: "sales",
    name: "Sales",
    description:
      "Software that helps teams find, reach and close customers — CRM, prospecting, outreach, pipeline management and conversation intelligence for founders selling their first contracts onward.",
  },
  {
    slug: "finance",
    name: "Finance",
    description:
      "Tools for managing money and risk: invoicing, bookkeeping, budgeting, pricing, payments and investment workflows for individuals, startups and small businesses.",
  },
  {
    slug: "no-code",
    name: "No-Code",
    description:
      "Platforms that let people build real products without writing code — site builders, internal tools, database apps and automation layers that put shipping within reach of non-engineers.",
  },
  {
    slug: "saas-business",
    name: "SaaS & Business",
    description:
      "The operational backbone of running a software company: HR, support, legal, documentation, internal platforms and vertical SaaS that serve businesses across industries.",
  },
  {
    slug: "other",
    name: "Other",
    description:
      "Useful products that don't fit the standard taxonomy — experiments, hardware companions, games, community projects and everything delightfully hard to categorise.",
  },
] as const;

export const categorySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
});

export type Category = (typeof categories)[number];
export type CategorySlug = Category["slug"];

export const categorySlugs = categories.map((c) => c.slug) as CategorySlug[];

export function isCategorySlug(value: string): value is CategorySlug {
  return (categorySlugs as readonly string[]).includes(value);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
