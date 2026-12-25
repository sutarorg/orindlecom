import { categories } from "@orindle/shared";

import { getCategoryCounts } from "@/features/products/service";
import { jsonService } from "@/lib/route-helpers";

/**
 * GET /api/categories — approved taxonomy with real product counts.
 * Counts of zero are omitted by the UI (no fake inventory).
 */
export async function GET() {
  return jsonService(async () => {
    const counts = await getCategoryCounts();
    return categories.map((category) => ({
      ...category,
      productCount: counts[category.slug] ?? 0,
    }));
  });
}
