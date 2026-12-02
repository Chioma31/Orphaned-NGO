import { jsonError } from "@/lib/http";
import { getGateway } from "@/lib/payments/paystack";
import { handleWebhook } from "@/lib/services/donations";

/**
 * POST /api/webhooks/paystack
 * The signature is checked against the raw body (read before any JSON
 * parsing). Paystack retries on non-2xx responses, and handling is
 * idempotent, so retries are safe.
 */
export async function POST(request: Request) {
  const gateway = getGateway();
  if (!gateway) return jsonError("Payments not configured", 503);

  const event = gateway.parseWebhook(await request.text(), request.headers.get("x-paystack-signature"));
  if (!event) return jsonError("Invalid signature", 401);

  await handleWebhook(event);
  return Response.json({ ok: true });
}
