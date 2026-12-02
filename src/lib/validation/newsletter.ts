import { z } from "zod";

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().max(200).pipe(z.email("Please enter a valid email address.")),
  /** Honeypot. */
  website: z.string().max(0).optional().or(z.literal("")),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;
