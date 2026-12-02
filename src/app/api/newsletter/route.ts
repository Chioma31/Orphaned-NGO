import { limit } from "@/lib/ratelimit";
import { clientIp, isSameOrigin, jsonError } from "@/lib/request";
import { requestSubscription } from "@/lib/services/newsletter";
import { newsletterSchema } from "@/lib/validation/newsletter";

/** POST /api/newsletter: start a double opt-in subscription. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Forbidden", 403);

  const rate = limit(`newsletter:${clientIp(request)}`, 5, 60_000);
  if (!rate.ok) return jsonError("Too many requests. Please wait a minute and try again.", 429);

  const body: unknown = await request.json().catch(() => null);
  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) return jsonError("Please enter a valid email address.", 400);
  if (parsed.data.website) return Response.json({ ok: true });

  await requestSubscription(parsed.data.email);
  return Response.json({ ok: true });
}
