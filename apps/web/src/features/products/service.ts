import "server-only";

import type { LaunchesQuery, ProductDetail, ProductList, ProductListResult } from "@orindle/shared";
import { categories, getCategoryBySlug } from "@orindle/shared";

import { fixturesEnabled } from "@/lib/fixtures";
import { fixtureProducts, type FixtureProduct } from "@/fixtures/data";

/**
 * Products feature service — the single data-access entry point for pages
 * and route handlers.
 *
 * Prompt 1 behavior: no database is connected, so the service returns an
 * honest empty result set. When `ORINDLE_FIXTURES=1` (isolated test runs
 * only) it serves in-memory fixtures so layouts can be exercised.
 *
 * Prompt 7 replaces the body of each function with Supabase queries that
 * implement the same contract. Sorting semantics are documented on
 * `launchesQuerySchema` and must be preserved.
 */

function startOfIsoWeek(date: Date): Date {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7; // Mon=1..Sun=7
  d.setUTCDate(d.getUTCDate() - (day - 1));
  return d;
}

function matchesQuery(product: FixtureProduct, query: LaunchesQuery): boolean {
  if (query.q) {
    const needle = query.q.toLowerCase();
    const haystack = [product.name, product.tagline, ...product.tags]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  if (query.category && product.category?.slug !== query.category) return false;
  if (query.pricing && product.pricingType !== query.pricing) return false;
  if (query.platform) {
    const needle = query.platform.toLowerCase();
    if (!product.platforms.some((p) => p.toLowerCase().includes(needle))) return false;
  }
  return true;
}

function sortProducts(products: FixtureProduct[], sort: LaunchesQuery["sort"]): FixtureProduct[] {
  const newest = (a: FixtureProduct, b: FixtureProduct) =>
    Date.parse(b.publishedAt) - Date.parse(a.publishedAt);

  switch (sort) {
    case "popular":
      return [...products].sort(
        (a, b) => b.upvoteCount - a.upvoteCount || newest(a, b),
      );
    case "trending":
      // Trailing 7-day upvote window (defined ranking semantics).
      return [...products].sort(
        (a, b) => b.recentUpvotes - a.recentUpvotes || newest(a, b),
      );
    case "this_week": {
      const weekStart = startOfIsoWeek(new Date()).getTime();
      return products
        .filter((p) => Date.parse(p.publishedAt) >= weekStart)
        .sort((a, b) => b.upvoteCount - a.upvoteCount || newest(a, b));
    }
    case "newest":
    default:
      return [...products].sort(newest);
  }
}

function toListItem(product: FixtureProduct): ProductList {
  const listItem = { ...product } as ProductList & Partial<FixtureProduct>;
  delete listItem.recentUpvotes;
  return listItem;
}

function paginate(items: ProductList[], query: LaunchesQuery): ProductListResult {
  const total = items.length;
  const totalPages = Math.ceil(total / query.perPage) || 0;
  const start = (query.page - 1) * query.perPage;
  return {
    items: items.slice(start, start + query.perPage),
    total,
    page: query.page,
    perPage: query.perPage,
    totalPages,
  };
}

function emptyResult(query: LaunchesQuery): ProductListResult {
  return {
    items: [],
    total: 0,
    page: query.page,
    perPage: query.perPage,
    totalPages: 0,
  };
}

export async function listProducts(
  query: LaunchesQuery,
): Promise<ProductListResult> {
  if (!fixturesEnabled()) return emptyResult(query);
  const filtered = fixtureProducts.filter((p) => matchesQuery(p, query));
  const sorted = sortProducts(filtered, query.sort).map(toListItem);
  return paginate(sorted, query);
}

/** Top launches for the homepage module — trailing 7-day momentum. */
export async function getTopProducts(limit = 3): Promise<ProductList[]> {
  if (!fixturesEnabled()) return [];
  return sortProducts(fixtureProducts, "trending")
    .slice(0, limit)
    .map(toListItem);
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductDetail | null> {
  if (!fixturesEnabled()) return null;
  const product = fixtureProducts.find((p) => p.slug === slug);
  if (!product) return null;
  const detail = { ...product } as ProductDetail & Partial<FixtureProduct>;
  delete detail.recentUpvotes;
  return detail;
}

/** 3–4 real listings from the same category (never invented). */
export async function getSimilarProducts(
  slug: string,
  limit = 4,
): Promise<ProductList[]> {
  if (!fixturesEnabled()) return [];
  const current = fixtureProducts.find((p) => p.slug === slug);
  if (!current) return [];

  const sameCategory = fixtureProducts.filter(
    (p) =>
      p.slug !== slug &&
      current.category !== null &&
      p.category?.slug === current.category.slug,
  );
  const byTag = fixtureProducts.filter(
    (p) =>
      p.slug !== slug &&
      !sameCategory.includes(p) &&
      p.tags.some((t) => current.tags.includes(t)),
  );
  return [...sameCategory, ...byTag]
    .slice(0, limit)
    .map(toListItem);
}

/** Category product counts — real numbers only; zero counts are omitted in UI. */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = Object.fromEntries(
    categories.map((c) => [c.slug, 0]),
  );
  if (!fixturesEnabled()) return counts;
  for (const product of fixtureProducts) {
    if (product.category) {
      counts[product.category.slug] = (counts[product.category.slug] ?? 0) + 1;
    }
  }
  return counts;
}

export async function getCategoryProducts(
  slug: string,
  query: LaunchesQuery,
): Promise<ProductListResult> {
  if (!fixturesEnabled()) return emptyResult(query);
  if (!getCategoryBySlug(slug)) return emptyResult(query);
  return listProducts({ ...query, category: slug, sort: query.sort });
}
