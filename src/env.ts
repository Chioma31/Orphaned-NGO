import { z } from "zod";

/**
 * Environment variables, validated once at startup. Later phases add the
 * database, Payload, Paystack and email keys here (server-only values go in a
 * separate `server-only` module so they can never reach the browser bundle).
 */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
});

const parsed = schema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  // Referenced literally so Next.js can inline it into client bundles.
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

export const env = parsed.data;
