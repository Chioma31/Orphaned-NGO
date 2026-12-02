import "server-only";
import { env } from "@/env";

/** Client IP from proxy headers (Vercel / Nginx), falling back to a constant for local dev. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

/**
 * CSRF guard for POST Route Handlers: the Origin header must match this site.
 * Browsers always send Origin on cross-site POSTs, so a mismatch means the
 * request came from another site.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set([new URL(env.NEXT_PUBLIC_SITE_URL).origin, new URL(request.url).origin]);
  return allowed.has(origin);
}

export function jsonError(message: string, status: number, extra?: Record<string, unknown>): Response {
  return Response.json({ ok: false, error: message, ...extra }, { status });
}
