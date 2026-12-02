import "server-only";
import { z } from "zod";
import { env } from "@/env";
import { limit } from "./ratelimit";

/** Client IP from proxy headers (Vercel / Nginx); a constant locally. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

/**
 * CSRF guard: a POST must come from this site. Browsers always send Origin
 * on cross-site POSTs, so a missing or foreign Origin is rejected.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin === new URL(env.NEXT_PUBLIC_SITE_URL).origin || origin === new URL(request.url).origin;
}

export function jsonError(message: string, status: number, extra?: Record<string, unknown>): Response {
  return Response.json({ ok: false, error: message, ...extra }, { status });
}

/**
 * The checks every public POST Route Handler needs, in order: same origin,
 * rate limit per IP, then JSON body validation. Returns the parsed data, or
 * the error Response to send back.
 */
export async function readPost<S extends z.ZodType>(
  request: Request,
  schema: S,
  rate: { key: string; max?: number; windowMs?: number },
): Promise<{ data: z.infer<S> } | { error: Response }> {
  if (!isSameOrigin(request)) return { error: jsonError("Forbidden", 403) };

  const { ok, retryAfterSeconds } = limit(`${rate.key}:${clientIp(request)}`, rate.max ?? 5, rate.windowMs ?? 60_000);
  if (!ok) {
    return {
      error: jsonError("Too many requests. Please wait a minute and try again.", 429, {
        retryAfter: retryAfterSeconds,
      }),
    };
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return {
      error: jsonError("Please check the form and try again.", 400, {
        issues: z.flattenError(parsed.error).fieldErrors,
      }),
    };
  }
  return { data: parsed.data };
}
