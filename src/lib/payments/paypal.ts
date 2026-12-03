import "server-only";
import { formatMoney, toMajor, toMinor } from "./money";
import { obj, requestJson, str, type Json, type PaymentGateway, type VerifiedTransaction } from "./gateway";

const API = { test: "https://api-m.sandbox.paypal.com", live: "https://api-m.paypal.com" } as const;

/** Capture status → our status. */
function captureStatus(order: Json): { status: VerifiedTransaction["status"]; capture: Json } {
  const capture = obj((obj(obj((order.purchase_units as Json[] | undefined)?.[0]).payments).captures as Json[])?.[0]);
  if (order.status === "VOIDED") return { status: "failed", capture };
  if (order.status !== "COMPLETED") return { status: "abandoned", capture };
  switch (capture.status) {
    case "COMPLETED":
      return { status: "success", capture };
    case "DECLINED":
    case "FAILED":
      return { status: "failed", capture };
    default:
      return { status: "pending", capture };
  }
}

export function createPaypalGateway(config: {
  clientId: string;
  clientSecret: string;
  webhookId: string | undefined;
  mode: "test" | "live";
  brandName: string;
}): PaymentGateway {
  const base = API[config.mode];
  let token: { value: string; expiresAt: number } | null = null;

  async function accessToken(): Promise<string> {
    if (token && token.expiresAt > Date.now()) return token.value;
    const json = await requestJson("PayPal", `${base}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });
    // Refresh a minute early.
    token = { value: String(json.access_token), expiresAt: Date.now() + (Number(json.expires_in) - 60) * 1000 };
    return token.value;
  }

  async function call(path: string, body?: unknown, requestId?: string): Promise<Json> {
    return requestJson("PayPal", `${base}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Authorization: `Bearer ${await accessToken()}`,
        "Content-Type": "application/json",
        // Makes retried creates and captures idempotent.
        ...(requestId ? { "PayPal-Request-Id": requestId } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  return {
    name: "paypal",
    supportsMonthly: false,
    currencies: ["USD"],

    async initialize({ reference, amount, currency, description, returnUrl, cancelUrl }) {
      const order = await call(
        "/v2/checkout/orders",
        {
          intent: "CAPTURE",
          purchase_units: [
            {
              reference_id: reference,
              custom_id: reference,
              description: `${description} (${formatMoney(amount, currency)})`.slice(0, 127),
              amount: { currency_code: currency, value: toMajor(amount).toFixed(2) },
            },
          ],
          payment_source: {
            paypal: {
              experience_context: {
                brand_name: config.brandName.slice(0, 127),
                user_action: "PAY_NOW",
                shipping_preference: "NO_SHIPPING",
                return_url: returnUrl,
                cancel_url: cancelUrl,
              },
            },
          },
        },
        reference,
      );
      const links = (order.links as Json[] | undefined) ?? [];
      const approve = links.find((link) => link.rel === "payer-action" || link.rel === "approve");
      if (!approve) throw new Error("PayPal order has no approval link");
      return { providerRef: String(order.id), redirectUrl: String(approve.href) };
    },

    async verify(orderId) {
      const path = `/v2/checkout/orders/${encodeURIComponent(orderId)}`;
      let order = await call(path);
      if (order.status === "APPROVED") {
        // The donor approved but the money has not moved yet: capture it now.
        // If the webhook captured it first, fetch the finished order instead.
        order = await call(`${path}/capture`, {}, `${orderId}-capture`).catch(() => call(path));
      }
      const { status, capture } = captureStatus(order);
      const amount = obj(capture.amount);
      return {
        status,
        amount: amount.value ? toMinor(Number(amount.value)) : 0,
        currency: str(amount.currency_code) ?? "",
        paidAt: str(capture.create_time),
        channel: "paypal",
        cardBrand: null,
        cardLast4: null,
        subscriptionCode: null,
        gatewayResponse: str(capture.status) ?? str(order.status),
      };
    },

    async parseWebhook(rawBody, headers) {
      if (!config.webhookId) return null;
      const body = obj(JSON.parse(rawBody));
      const check = await call("/v1/notifications/verify-webhook-signature", {
        auth_algo: headers.get("paypal-auth-algo"),
        cert_url: headers.get("paypal-cert-url"),
        transmission_id: headers.get("paypal-transmission-id"),
        transmission_sig: headers.get("paypal-transmission-sig"),
        transmission_time: headers.get("paypal-transmission-time"),
        webhook_id: config.webhookId,
        webhook_event: body,
      }).catch(() => ({}) as Json);
      if (check.verification_status !== "SUCCESS") return null;

      const event = str(body.event_type) ?? "unknown";
      const resource = obj(body.resource);
      // Orders carry our reference on the purchase unit; captures carry it directly.
      const reference =
        str(resource.custom_id) ?? str(obj((resource.purchase_units as Json[] | undefined)?.[0]).custom_id);
      const relevant = event === "CHECKOUT.ORDER.APPROVED" || event.startsWith("PAYMENT.CAPTURE.");
      return { event, action: relevant && reference ? { kind: "confirm", reference } : null, raw: body };
    },
  };
}
