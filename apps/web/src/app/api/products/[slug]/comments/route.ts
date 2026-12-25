import { z } from "zod";
import { API_ERROR_CODES, createCommentSchema } from "@orindle/shared";

import { listComments, resolveProductId } from "@/features/community/service";
import { getSession } from "@/lib/session";
import { jsonService, parseBody } from "@/lib/route-helpers";
import { NOT_CONNECTED_MESSAGES, ServiceError, notConnected } from "@/lib/service-error";

type Props = { params: Promise<{ slug: string }> };

/** GET /api/products/[slug]/comments — paginated discussion (newest first). */
export async function GET(request: Request, { params }: Props) {
  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const page = z.coerce.number().int().positive().catch(1).parse(searchParams.get("page") ?? undefined);

  return jsonService(async () => {
    const productId = await resolveProductId(slug);
    if (!productId) {
      throw new ServiceError(API_ERROR_CODES.NOT_FOUND, "Product not found.");
    }
    return listComments(productId, page);
  });
}

/**
 * POST /api/products/[slug]/comments — requires a session.
 * Prompt 1: always UNAUTHENTICATED (no auth backend yet), so the UI shows
 * sign-in prompts. Prompt 7 wires Supabase writes with RLS.
 */
export async function POST(request: Request, { params }: Props) {
  const { slug } = await params;
  return jsonService(
    async () => {
      const session = await getSession();
      if (!session) {
        throw new ServiceError(
          API_ERROR_CODES.UNAUTHENTICATED,
          "Sign in to join the discussion.",
        );
      }
      const productId = await resolveProductId(slug);
      if (!productId) {
        throw new ServiceError(API_ERROR_CODES.NOT_FOUND, "Product not found.");
      }
      const body = parseBody(createCommentSchema, await request.json().catch(() => ({})));
      void body;
      // Reaching here requires a session that Prompt 1 cannot issue yet.
      throw notConnected(NOT_CONNECTED_MESSAGES.comment);
    },
    { successStatus: 201 },
  );
}
