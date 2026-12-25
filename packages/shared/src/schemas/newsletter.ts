import { z } from "zod";

/**
 * Newsletter subscription requires explicit consent — publishing a product
 * never subscribes anyone automatically (backend blueprint §11).
 */
export const newsletterSubscribeSchema = z.object({
  email: z.string().email(),
});

export type NewsletterSubscribeInput = z.infer<typeof newsletterSubscribeSchema>;

export const newsletterSubscribeResultSchema = z.object({
  subscribed: z.literal(true),
  /** Unsubscribe URL echoed for transparency in confirmations. */
  unsubscribeUrl: z.string().optional(),
});

export type NewsletterSubscribeResult = z.infer<
  typeof newsletterSubscribeResultSchema
>;
