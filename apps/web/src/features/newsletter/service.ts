import "server-only";

import type { NewsletterSubscribeResult } from "@orindle/shared";

import { fixturesEnabled } from "@/lib/fixtures";
import { NOT_CONNECTED_MESSAGES, notConnected } from "@/lib/service-error";

/**
 * Newsletter subscription service.
 * Requires explicit consent — never auto-subscribes founders.
 * Prompt 7 wires Supabase storage + Resend confirmation.
 */
export async function subscribe(email: string): Promise<NewsletterSubscribeResult> {
  if (!fixturesEnabled()) {
    throw notConnected(NOT_CONNECTED_MESSAGES.newsletter);
  }
  // Fixture runs simulate a successful consent capture.
  void email;
  return { subscribed: true };
}
