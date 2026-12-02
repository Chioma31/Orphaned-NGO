import { z } from "zod";

/** Shared by the contact form (client) and /api/contact (server). */

export const CONTACT_SUBJECTS = ["general", "partnership", "donation", "program", "volunteer"] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.string().trim().max(200).pipe(z.email("Please enter a valid email address.")),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s()-]*$/, "Please enter a valid phone number.")
    .optional()
    .or(z.literal("")),
  subject: z.enum(CONTACT_SUBJECTS, { error: "Please choose a subject." }),
  message: z.string().trim().min(10, "Please write a little more (at least 10 characters).").max(5000),
  /** Honeypot: real visitors never see or fill this field. */
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof contactSchema>;

export function isContactSubject(value: string | undefined): value is ContactSubject {
  return Boolean(value && (CONTACT_SUBJECTS as readonly string[]).includes(value));
}
