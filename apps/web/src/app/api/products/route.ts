import { API_ERROR_CODES, publishProductSchema } from "@orindle/shared";

import { publishProduct } from "@/features/submit/service";
import { getSession } from "@/lib/session";
import { jsonService, parseBody } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

/**
 * POST /api/products — create and instantly publish a product.
 *
 * Publication rules (backend blueprint §4.2):
 * - Valid input publishes immediately after server validation.
 * - There is NO pending_review / approval state, ever.
 * - Publication does not require payment.
 *
 * Prompt 1: requires a session (none exists yet → 401) and reports
 * NOT_CONNECTED outside fixture runs. Prompt 7 wires Supabase inserts with
 * RLS + slug uniqueness.
 */
export async function POST(request: Request) {
  return jsonService(
    async () => {
      const session = await getSession();
      if (!session) {
        throw new ServiceError(
          API_ERROR_CODES.UNAUTHENTICATED,
          "Sign in to publish a product.",
        );
      }
      const input = parseBody(
        publishProductSchema,
        await request.json().catch(() => ({})),
      );
      return publishProduct(input);
    },
    { successStatus: 201 },
  );
}
