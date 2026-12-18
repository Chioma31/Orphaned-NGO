import { z } from "zod";

/*
 * Environment variables, validated at startup.
 *
 * `env` holds values that are safe in the browser. Server secrets are read
 * through `getServerEnv()`, which the Payload config calls on boot, so a
 * malformed secret stops the server immediately. Secrets are never prefixed
 * NEXT_PUBLIC_, so Next.js never inlines them into client bundles.
 */

function parse<T extends z.ZodType>(schema: T, values: Record<string, string | undefined>): z.infer<T> {
  const result = schema.safeParse(values);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

/** Treat empty strings in .env as "not set". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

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

  // Payments. Each gateway is offered to donors only once its keys are set.
  // "test" uses Paystack test keys.
  PAYMENTS_MODE: z.enum(["test", "live"]).default("test"),
  PAYSTACK_SECRET_KEY: optional(z.string().regex(/^sk_(test|live)_/, "PAYSTACK_SECRET_KEY must start with sk_")),
  // Stripe is switched off (see src/lib/payments/index.ts); these are kept so it can be turned back on.
  STRIPE_SECRET_KEY: optional(z.string().regex(/^(sk|rk)_(test|live)_/, "STRIPE_SECRET_KEY must start with sk_")),
  STRIPE_WEBHOOK_SECRET: optional(z.string().startsWith("whsec_", "STRIPE_WEBHOOK_SECRET must start with whsec_")),

  // Email: Resend if RESEND_API_KEY is set, otherwise SMTP if SMTP_HOST is set, otherwise console only.
  EMAIL_FROM: z.email().default("support@lwbprojects.org"),
  EMAIL_FROM_NAME: z.string().default("Website"),
  RESEND_API_KEY: optional(z.string()),
  SMTP_HOST: optional(z.string()),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: optional(z.string()),
  SMTP_PASS: optional(z.string()),

  // Protects /api/cron/* (Vercel Cron sends it as a Bearer token).
  CRON_SECRET: optional(z.string().min(16, "CRON_SECRET must be at least 16 characters")),

  // Media storage: Cloudflare R2 (or any S3) when S3_BUCKET is set, otherwise the local ./media folder.
  S3_BUCKET: optional(z.string()),
  S3_ENDPOINT: optional(z.url()),
  S3_ACCESS_KEY_ID: optional(z.string()),
  S3_SECRET_ACCESS_KEY: optional(z.string()),
  S3_REGION: z.string().default("auto"),
});

export type ServerEnv = z.infer<typeof serverSchema>;

let serverEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  serverEnv ??= parse(serverSchema, process.env);
  if (
    serverEnv.PAYSTACK_SECRET_KEY &&
    !serverEnv.PAYSTACK_SECRET_KEY.slice(3).startsWith(`${serverEnv.PAYMENTS_MODE}_`)
  ) {
    throw new Error(`PAYSTACK_SECRET_KEY does not match PAYMENTS_MODE=${serverEnv.PAYMENTS_MODE}`);
  }
  // if (serverEnv.STRIPE_SECRET_KEY && !serverEnv.STRIPE_SECRET_KEY.slice(3).startsWith(`${serverEnv.PAYMENTS_MODE}_`)) {
  //   throw new Error(`STRIPE_SECRET_KEY does not match PAYMENTS_MODE=${serverEnv.PAYMENTS_MODE}`);
  // }
  return serverEnv;
}
