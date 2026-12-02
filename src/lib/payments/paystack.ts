import "server-only";
import { getServerEnv } from "@/env";
import type { PaymentGateway, TransactionStatus, VerifiedTransaction, WebhookEvent } from "./gateway";
import { formatMoney, type Currency } from "./money";
import { isValidSignature } from "./signature";

const API = "https://api.paystack.co";
const CHANNELS = ["card", "bank", "ussd", "bank_transfer", "qr"];

type Json = Record<string, unknown>;
const str = (value: unknown): string | null => (typeof value === "string" && value ? value : null);
const obj = (value: unknown): Json => (value && typeof value === "object" ? (value as Json) : {});

function toVerified(data: Json): VerifiedTransaction {
  const auth = obj(data.authorization);
  const status = str(data.status);
  return {
    reference: str(data.reference) ?? "",
    status: (["success", "failed", "abandoned"].includes(status ?? "") ? status : "pending") as TransactionStatus,
    amount: Number(data.amount ?? 0),
    currency: str(data.currency) ?? "",
    paidAt: str(data.paid_at) ?? str(data.paidAt),
    channel: str(data.channel),
    cardBrand: str(auth.brand) ?? str(auth.card_type),
    cardLast4: str(auth.last4),
    customerEmail: str(obj(data.customer).email),
    planCode: str(obj(data.plan).plan_code) ?? str(data.plan),
    gatewayResponse: str(data.gateway_response),
  };
}

export function createPaystackGateway(secretKey: string): PaymentGateway {
  async function call<T = Json>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
    const response = await fetch(`${API}${path}`, {
      method: init?.method ?? "GET",
      headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
    const json = (await response.json().catch(() => ({}))) as { status?: boolean; message?: string; data?: T };
    if (!response.ok || !json.status || json.data === undefined) {
      throw new Error(`Paystack ${path} failed: ${json.message ?? response.status}`);
    }
    return json.data;
  }

  return {
    name: "paystack",

    async initialize({ reference, email, amount, currency, callbackUrl, planCode, metadata }) {
      const data = await call<{ access_code: string; authorization_url: string }>("/transaction/initialize", {
        method: "POST",
        body: {
          reference,
          email,
          amount,
          currency,
          callback_url: callbackUrl,
          channels: CHANNELS,
          metadata,
          ...(planCode ? { plan: planCode } : {}),
        },
      });
      return { accessCode: data.access_code, authorizationUrl: data.authorization_url };
    },

    async verify(reference) {
      return toVerified(await call(`/transaction/verify/${encodeURIComponent(reference)}`));
    },

    async monthlyPlan(amount: number, currency: Currency) {
      const plans = await call<Json[]>(`/plan?interval=monthly&amount=${amount}&perPage=100`);
      const existing = plans.find((p) => p.currency === currency && Number(p.amount) === amount && !p.is_deleted);
      if (existing) return String(existing.plan_code);
      const created = await call<{ plan_code: string }>("/plan", {
        method: "POST",
        body: { name: `Monthly donation ${formatMoney(amount, currency)}`, interval: "monthly", amount, currency },
      });
      return created.plan_code;
    },

    parseWebhook(rawBody, signature): WebhookEvent | null {
      if (!isValidSignature(rawBody, signature, secretKey)) return null;
      const body = obj(JSON.parse(rawBody));
      const data = obj(body.data);
      return {
        event: str(body.event) ?? "unknown",
        reference: str(data.reference),
        planCode: str(obj(data.plan).plan_code),
        customerEmail: str(obj(data.customer).email),
        subscriptionCode: str(data.subscription_code) ?? str(obj(data.subscription).subscription_code),
        raw: body,
      };
    },
  };
}

let gateway: PaymentGateway | null | undefined;

/** The configured gateway, or null when payment keys are not set. */
export function getGateway(): PaymentGateway | null {
  if (gateway === undefined) {
    const key = getServerEnv().PAYSTACK_SECRET_KEY;
    gateway = key ? createPaystackGateway(key) : null;
  }
  return gateway;
}
