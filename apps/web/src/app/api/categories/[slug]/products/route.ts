import { launchesQuerySchema } from "@orindle/shared";

import { getCategoryProducts } from "@/features/products/service";
import { jsonService, parseQuery } from "@/lib/route-helpers";

type Props = { params: Promise<{ slug: string }> };

/** GET /api/categories/[slug]/products — filtered category listings. */
export async function GET(request: Request, { params }: Props) {
  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  return jsonService(() =>
    getCategoryProducts(slug, parseQuery(launchesQuerySchema, searchParams)),
  );
}
