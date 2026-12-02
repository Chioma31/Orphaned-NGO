import { z } from "zod";

/** Field rules shared by every public form. */

export const personName = z.string().trim().min(2, "Please enter your full name.").max(120);

export const email = z.string().trim().max(200).pipe(z.email("Please enter a valid email address."));

export const optionalPhone = z
  .string()
  .trim()
  .max(30)
  .regex(/^[+\d\s()-]*$/, "Please enter a valid phone number.")
  .optional()
  .or(z.literal(""));

/** Hidden anti-spam field: people never see it, so it must stay empty. */
export const honeypot = z.string().max(0).optional().or(z.literal(""));
