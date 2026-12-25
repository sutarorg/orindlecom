import { getSimilarProducts } from "@/features/products/service";
import { jsonService } from "@/lib/route-helpers";

type Props = { params: Promise<{ slug: string }> };

/** GET /api/products/[slug]/similar — 3–4 real related listings. */
export async function GET(_request: Request, { params }: Props) {
  const { slug } = await params;
  return jsonService(() => getSimilarProducts(slug, 4));
}
