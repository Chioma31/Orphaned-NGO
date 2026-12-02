/**
 * Fixed-window rate limiter kept in memory.
 *
 * Good enough for local development and a single server. On Vercel each
 * function instance has its own memory, so Phase 4/6 swaps this for Upstash
 * Ratelimit behind the same `limit()` signature.
 */

interface Window {
  count: number;
  resetAt: number;
}

const windows = new Map<string, Window>();
const MAX_KEYS = 10_000;

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function limit(key: string, max: number, windowMs: number, now = Date.now()): RateLimitResult {
  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    if (windows.size >= MAX_KEYS) {
      for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
    }
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: max - 1, retryAfterSeconds: 0 };
  }
  current.count += 1;
  const ok = current.count <= max;
  return {
    ok,
    remaining: Math.max(0, max - current.count),
    retryAfterSeconds: ok ? 0 : Math.ceil((current.resetAt - now) / 1000),
  };
}

/** Test helper. */
export function resetRateLimits(): void {
  windows.clear();
}
