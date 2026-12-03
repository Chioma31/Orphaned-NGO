import { jsonError } from "@/lib/http";
import { getGateway } from "@/lib/payments";
import { handleWebhook } from "@/lib/services/donations";

/**
 * POST /api/webhooks/stripe and /api/webhooks/paypal
 * The gateway checks authenticity against the raw body (read before any JSON
 * parsing). Providers retry on non-2xx responses, and handling is
 * idempotent, so retries are safe.
 */
export async function POST(request: Request, { params }: RouteContext<"/api/webhooks/[gateway]">) {
  const gateway = getGateway((await params).gateway);
  if (!gateway) return jsonError("Payments not configured", 404);

  const event = await gateway.parseWebhook(await request.text(), request.headers);
  if (!event) return jsonError("Invalid signature", 401);

  await handleWebhook(gateway.name, event);
  return Response.json({ ok: true });
}
