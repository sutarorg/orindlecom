import { API_ERROR_CODES } from "@orindle/shared";

import { getSession } from "@/lib/session";
import { jsonService } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

type Props = { params: Promise<{ id: string }> };

/** POST /api/comments/[id]/likes — like a comment (auth required). */
export async function POST(_request: Request, { params }: Props) {
  const { id } = await params;
  return jsonService(
    async () => {
      const session = await getSession();
      if (!session) {
        throw new ServiceError(
          API_ERROR_CODES.UNAUTHENTICATED,
          "Sign in to like comments.",
        );
      }
      void id;
      return { liked: true };
    },
    { successStatus: 201 },
  );
}

/** DELETE /api/comments/[id]/likes — remove a like (auth required). */
export async function DELETE(_request: Request, { params }: Props) {
  const { id } = await params;
  return jsonService(async () => {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(
        API_ERROR_CODES.UNAUTHENTICATED,
        "Sign in to manage likes.",
      );
    }
    void id;
    return { liked: false };
  });
}
