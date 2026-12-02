import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import { resendAdapter } from "@payloadcms/email-resend";
import type { ServerEnv } from "../../env";

/**
 * Payload email adapter picked from .env: Resend when RESEND_API_KEY is set,
 * otherwise SMTP when SMTP_HOST is set, otherwise none (Payload logs emails
 * to the console, which is fine for development).
 */
export function emailAdapter(env: ServerEnv) {
  const from = { defaultFromAddress: env.EMAIL_FROM, defaultFromName: env.EMAIL_FROM_NAME };
  if (env.RESEND_API_KEY) return resendAdapter({ ...from, apiKey: env.RESEND_API_KEY });
  if (env.SMTP_HOST) {
    return nodemailerAdapter({
      ...from,
      transportOptions: {
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      },
    });
  }
  return undefined;
}
