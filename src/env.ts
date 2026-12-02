import { z } from "zod";

/*
 * Environment variables, validated at startup.
 *
 * `env` holds values that are safe in the browser. Server secrets are read
 * through `getServerEnv()`, which the Payload config calls on boot, so a
 * missing or malformed secret stops the server immediately. Secrets are never
 * prefixed NEXT_PUBLIC_, so Next.js never inlines them into client bundles.
 */

function parse<T extends z.ZodType>(schema: T, values: Record<string, string | undefined>): z.infer<T> {
  const result = schema.safeParse(values);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

const publicSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
});

export const env = parse(publicSchema, {
  NODE_ENV: process.env.NODE_ENV,
  // Referenced literally so Next.js can inline it into client bundles.
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

const serverSchema = publicSchema.extend({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: "DATABASE_URL must be a postgres:// connection string" }),
  PAYLOAD_SECRET: z.string().min(32, "PAYLOAD_SECRET must be at least 32 characters"),
});

let serverEnv: z.infer<typeof serverSchema> | undefined;

export function getServerEnv(): z.infer<typeof serverSchema> {
  serverEnv ??= parse(serverSchema, {
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    DATABASE_URL: process.env.DATABASE_URL,
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
  });
  return serverEnv;
}
