import "server-only";

import type {
  FounderPage,
  FounderProfile,
  FounderPublicActivity,
} from "@orindle/shared";

import { fixturesEnabled } from "@/lib/fixtures";
import { fixtureFounders, fixtureProducts } from "@/fixtures/data";

/**
 * Founders feature service.
 * Prompt 1: honest empty results unless running isolated fixture tests.
 * Prompt 7: swap bodies for Supabase profile queries (RLS: public fields only).
 */

function buildFounderPage(username: string): FounderPage | null {
  const template = fixtureFounders.find((f) => f.profile.username === username);
  if (!template) return null;

  const products = fixtureProducts.filter(
    (p) => p.founder.username === username,
  );

  const activity: FounderPublicActivity[] = products
    .flatMap((p) =>
      p.changelog.map((entry) => ({
        type: "changelog" as const,
        createdAt: entry.publishedAt,
        title: `${p.name} — ${entry.title}`,
        href: `/launches/${p.slug}`,
      })),
    )
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 8);

  for (const product of products) {
    activity.push({
      type: "product",
      createdAt: product.publishedAt,
      title: `Launched ${product.name}`,
      href: `/launches/${product.slug}`,
    });
  }
  activity.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const profile: FounderProfile = {
    ...template.profile,
    stats: {
      productCount: products.length,
      totalUpvotes: products.reduce((sum, p) => sum + p.upvoteCount, 0),
      totalBookmarks: 0,
    },
  };

  return {
    profile,
    products: products.map((product) => product),
    activity: activity.slice(0, 10),
  };
}

export async function getFounder(username: string): Promise<FounderPage | null> {
  if (!fixturesEnabled()) return null;
  return buildFounderPage(username);
}

/** Public founder index — only founders with published products. */
export async function listFounders(): Promise<
  Array<{ profile: FounderProfile }>
> {
  if (!fixturesEnabled()) return [];
  const usernames = new Set(fixtureProducts.map((p) => p.founder.username));
  return fixtureFounders
    .filter((f) => usernames.has(f.profile.username))
    .map((f) => {
      const page = buildFounderPage(f.profile.username);
      return { profile: page!.profile };
    });
}
