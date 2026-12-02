/** Result of a JSON POST to one of our API routes. */
export type PostResult<T> = ({ ok: true } & T) | { ok: false; error?: string };

/**
 * POST JSON and read our standard `{ ok, error }` response. Network failures
 * resolve to `{ ok: false }` instead of throwing, so callers have one path.
 */
export async function postJson<T = object>(url: string, body: unknown): Promise<PostResult<T>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (response.ok) return { ...(data as T), ok: true };
    return { ok: false, error: typeof data.error === "string" ? data.error : undefined };
  } catch {
    return { ok: false };
  }
}
