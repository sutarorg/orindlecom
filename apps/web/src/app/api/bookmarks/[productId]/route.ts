import { API_ERROR_CODES } from "@orindle/shared";

import { getSession } from "@/lib/session";
import { jsonService } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

type Props = { params: Promise<{ productId: string }> };

/**
 * POST /api/bookmarks/[productId] — save a product (private to the user).
 * Prompt 1 returns 401 (no sessions exist); UI prompts sign-in instead.
 * Prompt 7: Supabase RLS — only the bookmark owner can read/delete rows.
 */
export async function POST(_request: Request, { params }: Props) {
  const { productId } = await params;
  return jsonService(
    async () => {
      const session = await getSession();
      if (!session) {
        throw new ServiceError(
          API_ERROR_CODES.UNAUTHENTICATED,
          "Sign in to bookmark products.",
        );
      }
      void productId;
      return { bookmarked: true };
    },
    { successStatus: 201 },
  );
}

/** DELETE /api/bookmarks/[productId] — remove a saved product. */
export async function DELETE(_request: Request, { params }: Props) {
  const { productId } = await params;
  return jsonService(async () => {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(
        API_ERROR_CODES.UNAUTHENTICATED,
        "Sign in to manage bookmarks.",
      );
    }
    void productId;
    return { bookmarked: false };
  });
}
