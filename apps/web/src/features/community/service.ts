import "server-only";

import type { CommentList } from "@orindle/shared";

import { fixturesEnabled } from "@/lib/fixtures";
import { fixtureComments } from "@/fixtures/data";
import { getProductBySlug } from "@/features/products/service";

/**
 * Community feature service — product comments with one-level replies.
 * Prompt 1: signed-out viewers read an honest empty list outside fixture
 * runs. Prompt 7 implements Supabase reads/writes with RLS.
 */

const PER_PAGE = 10;

export async function listComments(
  productId: string,
  page = 1,
): Promise<CommentList> {
  const all: CommentList["items"] = [];
  if (fixturesEnabled()) {
    const product = fixtureComments.some((c) => c.productId === productId);
    if (product) all.push(...fixtureComments);
  }

  const total = all.length;
  const totalPages = Math.ceil(total / PER_PAGE) || 0;
  const start = (page - 1) * PER_PAGE;
  return {
    items: all.slice(start, start + PER_PAGE),
    total,
    page,
    perPage: PER_PAGE,
    totalPages,
  };
}

/** Resolve a product id or slug to the internal product id. */
export async function resolveProductId(reference: string): Promise<string | null> {
  const bySlug = await getProductBySlug(reference);
  if (bySlug) return bySlug.id;
  if (fixturesEnabled() && fixtureComments.some((c) => c.productId === reference)) {
    return reference;
  }
  return null;
}
