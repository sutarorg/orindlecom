import { API_ERROR_CODES } from "@orindle/shared";

import { getProductBySlug } from "@/features/products/service";
import { jsonService } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

type Props = { params: Promise<{ slug: string }> };

/** GET /api/products/[slug] — full public product detail. */
export async function GET(_request: Request, { params }: Props) {
  const { slug } = await params;
  return jsonService(async () => {
    const product = await getProductBySlug(slug);
    if (!product) {
      throw new ServiceError(API_ERROR_CODES.NOT_FOUND, "Product not found.");
    }
    return product;
  });
}
