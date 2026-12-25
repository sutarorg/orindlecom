import { z } from "zod";
import { API_ERROR_CODES } from "@orindle/shared";

import { jsonService, parseBody } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email(),
  message: z.string().trim().min(10).max(4000),
});

/**
 * POST /api/contact — contact form destination (tejassutar.business@gmail.com).
 * Prompt 1 validates input and honestly reports NOT_CONNECTED (no mail
 * transport wired yet); Prompt 7 connects Resend delivery + email_logs.
 */
export async function POST(request: Request) {
  parseBody(contactSchema, await request.json().catch(() => ({})));
  return jsonService(() => {
    throw new ServiceError(
      API_ERROR_CODES.NOT_CONNECTED,
      "The contact form is not connected in this environment — your message was not sent. You can email us directly instead.",
    );
  });
}
