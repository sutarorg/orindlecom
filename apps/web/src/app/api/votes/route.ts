import { z } from "zod";
import { API_ERROR_CODES } from "@orindle/shared";

import { getSession } from "@/lib/session";
import { jsonService, parseBody } from "@/lib/route-helpers";
import { NOT_CONNECTED_MESSAGES, ServiceError, notConnected } from "@/lib/service-error";

const voteSchema = z.object({ productId: z.string().min(1) });

/**
 * POST /api/votes — upvote a product (one per user per product).
 * Prompt 1: no session can exist, so this honestly returns 401; the UI
 * shows sign-in prompts before ever calling it. Prompt 7 wires Supabase
 * with a unique (product_id, user_id) constraint and self-vote prevention.
 */
export async function POST(request: Request) {
  return jsonService(
    async () => {
      const session = await getSession();
      if (!session) {
        throw new ServiceError(
          API_ERROR_CODES.UNAUTHENTICATED,
          "Sign in to upvote products.",
        );
      }
      parseBody(voteSchema, await request.json().catch(() => ({})));
      throw notConnected(NOT_CONNECTED_MESSAGES.vote);
    },
    { successStatus: 201 },
  );
}
