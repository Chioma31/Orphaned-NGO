import { z } from "zod";
import { CONTACT_SUBJECTS, keysOf, type ContactSubject } from "@/content/options";
import { email, honeypot, optionalPhone, personName } from "./fields";

/** Shared by the contact form (client) and /api/contact (server). */
export const contactSchema = z.object({
  name: personName,
  email,
  phone: optionalPhone,
  subject: z.enum(keysOf(CONTACT_SUBJECTS), { error: "Please choose a subject." }),
  message: z.string().trim().min(10, "Please write a little more (at least 10 characters).").max(5000),
  website: honeypot,
});

export type ContactInput = z.infer<typeof contactSchema>;

export function isContactSubject(value: string | undefined): value is ContactSubject {
  return Boolean(value && Object.hasOwn(CONTACT_SUBJECTS, value));
}
