import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import {
  obj,
  requestJson,
  str,
  unixToIso,
  type Json,
  type PaymentGateway,
  type VerifiedTransaction,
  type WebhookAction,
} from "./gateway";

const API = "https://api.stripe.com/v1";
const SIGNATURE_TOLERANCE_S = 300;

/** Stripe's form encoding: `{ a: { b: 1 } }` → `a[b]=1`. */
function encode(params: Json, prefix = "", out = new URLSearchParams()): URLSearchParams {
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const name = prefix ? `${prefix}[${key}]` : key;
    if (typeof value === "object") encode(value as Json, name, out);
    else out.append(name, String(value));
  }
  return out;
}

/**
 * Stripe webhook check: header `t=<time>,v1=<sig>`; sig = HMAC-SHA256 of
 * `<time>.<raw body>` with the endpoint secret, within five minutes.
 */
export function isValidStripeSignature(rawBody: string, header: string | null, secret: string, now = Date.now()) {
  if (!header) return false;
  const parts = header.split(",").map((part) => part.split("=") as [string, string]);
  const time = Number(parts.find(([key]) => key === "t")?.[1]);
  if (!Number.isFinite(time) || Math.abs(now / 1000 - time) > SIGNATURE_TOLERANCE_S) return false;
  const expected = createHmac("sha256", secret).update(`${time}.${rawBody}`).digest();
  return parts.some(([key, value]) => {
    if (key !== "v1") return false;
    const actual = Buffer.from(value, "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  });
}

function sessionStatus(session: Json): VerifiedTransaction["status"] {
  if (session.payment_status === "paid" || session.payment_status === "no_payment_required") return "success";
  if (session.status === "expired") return "abandoned";
  return "pending";
}

/** A subscription invoice's id (field moved under `parent` in newer API versions). */
const invoiceSubscription = (invoice: Json) =>
  str(invoice.subscription) ?? str(obj(obj(invoice.parent).subscription_details).subscription);

export function createStripeGateway(secretKey: string, webhookSecret: string | undefined): PaymentGateway {
  const call = (path: string, body?: Json) =>
    requestJson("Stripe", `${API}${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: body ? encode(body) : undefined,
    });

  return {
    name: "stripe",
    supportsMonthly: true,
    currencies: ["USD", "NGN"],

    async initialize({ reference, email, amount, currency, monthly, description, returnUrl, cancelUrl }) {
      const metadata = { reference };
      const session = await call("/checkout/sessions", {
        mode: monthly ? "subscription" : "payment",
        client_reference_id: reference,
        customer_email: email,
        success_url: returnUrl,
        cancel_url: cancelUrl,
        metadata,
        line_items: {
          0: {
            quantity: 1,
            price_data: {
              currency: currency.toLowerCase(),
              unit_amount: amount,
              product_data: { name: description },
              recurring: monthly ? { interval: "month" } : undefined,
            },
          },
        },
        ...(monthly
          ? { subscription_data: { metadata } }
          : { submit_type: "donate", payment_intent_data: { metadata } }),
      });
      return { providerRef: String(session.id), redirectUrl: String(session.url) };
    },

    async verify(sessionId) {
      const session = await call(
        `/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=payment_intent.latest_charge`,
      );
      const charge = obj(obj(session.payment_intent).latest_charge);
      const details = obj(charge.payment_method_details);
      const card = obj(details.card);
      return {
        status: sessionStatus(session),
        amount: Number(session.amount_total ?? 0),
        currency: (str(session.currency) ?? "").toUpperCase(),
        paidAt: unixToIso(charge.created) ?? (session.subscription ? new Date().toISOString() : null),
        channel: str(details.type) ?? (session.subscription ? "card" : null),
        cardBrand: str(card.brand),
        cardLast4: str(card.last4),
        subscriptionCode: str(session.subscription),
        gatewayResponse: str(charge.outcome && obj(charge.outcome).seller_message) ?? str(session.status),
      };
    },

    async parseWebhook(rawBody, headers) {
      if (!webhookSecret || !isValidStripeSignature(rawBody, headers.get("stripe-signature"), webhookSecret)) {
        return null;
      }
      const body = obj(JSON.parse(rawBody));
      const event = str(body.type) ?? "unknown";
      const data = obj(obj(body.data).object);
      let action: WebhookAction | null = null;

      if (event.startsWith("checkout.session.") && str(data.client_reference_id)) {
        action = { kind: "confirm", reference: String(data.client_reference_id) };
      } else if (event === "invoice.paid" && data.billing_reason === "subscription_cycle") {
        const subscriptionCode = invoiceSubscription(data);
        if (subscriptionCode) {
          action = {
            kind: "renewal",
            subscriptionCode,
            reference: String(data.id),
            tx: {
              status: "success",
              amount: Number(data.amount_paid ?? 0),
              currency: (str(data.currency) ?? "").toUpperCase(),
              paidAt: unixToIso(obj(data.status_transitions).paid_at) ?? new Date().toISOString(),
              channel: "card",
              cardBrand: null,
              cardLast4: null,
              subscriptionCode,
              gatewayResponse: "invoice.paid",
            },
          };
        }
      }
      return { event, action, raw: body };
    },
  };
}
