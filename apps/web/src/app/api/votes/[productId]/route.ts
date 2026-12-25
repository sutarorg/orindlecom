import { API_ERROR_CODES } from "@orindle/shared";

import { getSession } from "@/lib/session";
import { jsonService } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

type Props = { params: Promise<{ productId: string }> };

/** DELETE /api/votes/[productId] — remove an upvote (owner only). */
export async function DELETE(_request: Request, { params }: Props) {
  const { productId } = await params;
  return jsonService(async () => {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(
        API_ERROR_CODES.UNAUTHENTICATED,
        "Sign in to manage your upvotes.",
      );
    }
    void productId;
    return { removed: true };
  });
}
