import { z } from "zod";
import { email, honeypot } from "./fields";

export const newsletterSchema = z.object({
  email: email.transform((value) => value.toLowerCase()),
  website: honeypot,
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;
