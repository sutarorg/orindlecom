import { z } from "zod";
import type { ProductQuery } from "@/lib/types";
import { getLaunchWeek } from "@/lib/weeks";

export function productWeekBounds(value: string): { start: string; end: string } | null {
  if (!/^\d{4}-(?:W)?\d{2}$/.test(value)) return null;
  const [year, week] = value.replace("W", "").split("-").map(Number);
  if (year < 1000 || week < 1 || week > 53) return null;
  const start = new Date(Date.UTC(year, 0, 4));
  start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7 + (week - 1) * 7);
  const launch = getLaunchWeek(start);
  if (launch.year !== year || launch.number !== week) return null;
  const end = new Date(start.getTime() + 7 * 86_400_000);
  return { start: start.toISOString(), end: end.toISOString() };
}

const querySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().regex(/^[a-z0-9-]{1,80}$/).optional(),
  sort: z.enum(["popular", "newest", "trending"]).optional(),
  pricing: z.enum(["free", "freemium", "paid", "open-source"]).optional(),
  week: z.string().refine(value => !!productWeekBounds(value), "Enter a valid ISO launch week.").optional(),
  page: z.string().regex(/^\d{1,4}$/).transform(Number).refine(value => value >= 1 && value <= 1000).optional(),
});

export function productQuery(params: URLSearchParams) {
  const parsed = querySchema.safeParse({
    search: params.get("q") ?? params.get("search") ?? undefined,
    category: params.get("category") ?? undefined,
    sort: params.get("sort") ?? undefined,
    pricing: params.get("pricing") ?? undefined,
    week: params.get("week") ?? undefined,
    page: params.get("page") ?? undefined,
  });
  if (!parsed.success) return parsed;
  return { ...parsed, data: Object.fromEntries(Object.entries(parsed.data).filter(([, value]) => value !== undefined)) as z.infer<typeof querySchema> };
}

export function productPageNumber(value: unknown): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 ? Math.min(value, 1000) : 1;
}

export function normalizeProductQuery(query: ProductQuery): ProductQuery {
  return { ...query, page: productPageNumber(query.page) };
}
