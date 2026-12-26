import type { ServiceResult } from "@/lib/types";

export type ContactInput = { name: string; email: string; subject: string; message: string };
export type ContactResult = ServiceResult<{ accepted: true }>;
export type UnsubscribeResult = ServiceResult<{ unsubscribed: true }>;

/** Frontend-only adapters. Prompt 07 must enforce server-side validation/rate limits and provider confirmation. */
export const supportService = {
  async contact(input: ContactInput): Promise<ContactResult> {
    // Do not log input, especially email and message content. Destination: SITE.email from lib/config.
    void input;
    return { ok: false, code: "unavailable", message: "Contact delivery isn't connected yet. Your message has not been sent or saved. Email Tejas directly instead." };
  },
  async unsubscribe(token: string): Promise<UnsubscribeResult> {
    // Never log a token or email; the real endpoint must verify the signed token and provider result.
    void token;
    return { ok: false, code: "unavailable", message: "Unsubscribe isn't connected yet. No subscription change was made. Use the unsubscribe link in a real newsletter email or contact Tejas to request removal." };
  },
};
