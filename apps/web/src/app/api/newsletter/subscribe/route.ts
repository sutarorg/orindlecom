import { newsletterSubscribeSchema } from "@orindle/shared";

import { subscribe } from "@/features/newsletter/service";
import { jsonService, parseBody } from "@/lib/route-helpers";

/**
 * POST /api/newsletter/subscribe — explicit consent only.
 * Prompt 1 honestly reports NOT_CONNECTED unless fixture tests run;
 * Prompt 7 wires Supabase storage + Resend confirmation.
 */
export async function POST(request: Request) {
  const body = parseBody(
    newsletterSubscribeSchema,
    await request.json().catch(() => ({})),
  );
  return jsonService(() => subscribe(body.email), { successStatus: 201 });
}
