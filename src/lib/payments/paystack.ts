import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { obj, requestJson, str, type Json, type PaymentGateway, type VerifiedTransaction } from "./gateway";

const API = "https://api.paystack.co";

/** Paystack webhook check: `x-paystack-signature` is HMAC-SHA512 of the raw body with the secret key. */
export function isValidPaystackSignature(rawBody: string, header: string | null, secretKey: string) {
  if (!header) return false;
  const expected = createHmac("sha512", secretKey).update(rawBody).digest();
  const actual = Buffer.from(header, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function txStatus(status: string | null): VerifiedTransaction["status"] {
  if (status === "success") return "success";
  if (status === "failed" || status === "reversed") return "failed";
  if (status === "abandoned") return "abandoned";
  return "pending";
}

/** The plan code on a transaction: a string on /verify, an object on webhooks. */
const planCode = (data: Json) =>
  str(data.plan) ?? str(obj(data.plan).plan_code) ?? str(obj(data.plan_object).plan_code);

function toVerified(data: Json): VerifiedTransaction {
  const auth = obj(data.authorization);
  return {
    status: txStatus(str(data.status)),
    amount: Number(data.amount ?? 0),
    currency: (str(data.currency) ?? "").toUpperCase(),
    paidAt: str(data.paid_at) ?? str(data.paidAt),
    channel: str(data.channel),
    cardBrand: str(auth.brand) ?? str(auth.card_type),
    cardLast4: str(auth.last4),
    // Each monthly donation gets its own plan, so the plan code identifies it on renewals.
    subscriptionCode: planCode(data),
    gatewayResponse: str(data.gateway_response),
  };
}

export function createPaystackGateway(secretKey: string): PaymentGateway {
  const call = async (path: string, body?: Json) =>
    obj(
      (
        await requestJson("Paystack", `${API}${path}`, {
          method: body ? "POST" : "GET",
          headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
          body: body ? JSON.stringify(body) : undefined,
        })
      ).data,
    );

  return {
    name: "paystack",
    supportsMonthly: true,
    // Donors choose dollars; the account charges naira (USD needs a registered
    // business on Paystack), converted at the rate set in Site settings.
    currencies: ["USD"],
    chargeCurrency: "NGN",

    async initialize({ reference, email, amount, currency, monthly, description, returnUrl, cancelUrl }) {
      // Monthly: a plan for this donation's amount; Paystack subscribes the donor after the first charge.
      const plan = monthly
        ? str(
            (await call("/plan", { name: `${description} (${reference})`, interval: "monthly", amount, currency }))
              .plan_code,
          )
        : null;
      const tx = await call("/transaction/initialize", {
        reference,
        email,
        amount,
        currency,
        callback_url: returnUrl,
        ...(plan ? { plan } : {}),
        metadata: { reference, description, cancel_action: cancelUrl },
      });
      return {
        providerRef: reference,
        redirectUrl: String(tx.authorization_url),
        accessCode: str(tx.access_code) ?? undefined,
      };
    },

    async verify(reference) {
      return toVerified(await call(`/transaction/verify/${encodeURIComponent(reference)}`));
    },

    async parseWebhook(rawBody, headers) {
      if (!isValidPaystackSignature(rawBody, headers.get("x-paystack-signature"), secretKey)) return null;
      const body = obj(JSON.parse(rawBody));
      const event = str(body.event) ?? "unknown";
      const data = obj(body.data);
      const reference = str(data.reference);
      if (event !== "charge.success" || !reference) return { event, action: null, raw: body };

      // Our own references start with DON-; any other charge on a plan is a monthly renewal.
      if (reference.startsWith("DON-")) return { event, action: { kind: "confirm", reference }, raw: body };
      const tx = toVerified(data);
      const action = tx.subscriptionCode
        ? { kind: "renewal" as const, subscriptionCode: tx.subscriptionCode, reference, tx }
        : null;
      return { event, action, raw: body };
    },
  };
}
