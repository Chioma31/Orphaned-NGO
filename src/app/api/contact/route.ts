import { limit } from "@/lib/ratelimit";
import { clientIp, isSameOrigin, jsonError } from "@/lib/request";
import { submitContactMessage } from "@/lib/services/contact";
import { contactSchema } from "@/lib/validation/contact";

/** POST /api/contact: validate, rate-limit (5/min/IP), store and notify. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Forbidden", 403);

  const rate = limit(`contact:${clientIp(request)}`, 5, 60_000);
  if (!rate.ok) {
    return jsonError("Too many messages. Please wait a minute and try again.", 429, {
      retryAfter: rate.retryAfterSeconds,
    });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Please check the form and try again.", 400, { issues: parsed.error.flatten().fieldErrors });
  }

  // Honeypot filled: pretend success so bots learn nothing.
  if (parsed.data.website) return Response.json({ ok: true });

  await submitContactMessage(parsed.data);
  return Response.json({ ok: true });
}
