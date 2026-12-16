import type { Currency } from "./money";

/*
 * What the donation services need from a payment provider. Paystack (cards,
 * bank, transfer; one-time and monthly) implements it, as does Stripe (switched off); the donor is
 * redirected to the provider's hosted checkout and back again.
 */

export const GATEWAYS = ["paystack", "stripe"] as const;
export type GatewayName = (typeof GATEWAYS)[number];

export interface InitializeInput {
  reference: string;
  email: string;
  /** Minor units. */
  amount: number;
  currency: Currency;
  monthly: boolean;
  description: string;
  /** Where the provider sends the donor after paying. */
  returnUrl: string;
  /** Where the provider sends the donor if they cancel. */
  cancelUrl: string;
}

export interface InitializedTransaction {
  /** The provider's id for this checkout (Paystack: our reference; Stripe: session id). */
  providerRef: string;
  /** The hosted checkout page to send the donor to. */
  redirectUrl: string;
  /** Paystack: opens the same checkout in a pop-up on our page. */
  accessCode?: string;
}

export type TransactionStatus = "success" | "failed" | "abandoned" | "pending";

export interface VerifiedTransaction {
  status: TransactionStatus;
  /** Minor units actually charged. */
  amount: number;
  currency: string;
  paidAt: string | null;
  channel: string | null;
  cardBrand: string | null;
  cardLast4: string | null;
  /** Monthly donations: the provider's subscription id. */
  subscriptionCode: string | null;
  gatewayResponse: string | null;
}

/** What a webhook asks us to do, already reduced to our own terms. */
export type WebhookAction =
  /** Re-check this donation with the provider. */
  | { kind: "confirm"; reference: string }
  /** A monthly subscription charged again: record a new donation. */
  | { kind: "renewal"; subscriptionCode: string; reference: string; tx: VerifiedTransaction };

export interface WebhookEvent {
  event: string;
  action: WebhookAction | null;
  /** The full event body, kept in the payment-events log. */
  raw: Record<string, unknown>;
}

export interface PaymentGateway {
  readonly name: GatewayName;
  readonly supportsMonthly: boolean;
  /** What donors may choose on the form. */
  readonly currencies: readonly Currency[];
  /** When set, the gateway charges in this currency instead, converted at the admin's exchange rate. */
  readonly chargeCurrency?: Currency;
  initialize(input: InitializeInput): Promise<InitializedTransaction>;
  /** Fetch the real status of a checkout. */
  verify(providerRef: string): Promise<VerifiedTransaction>;
  /** Check the webhook signature, then parse the event (null when it is not authentic). */
  parseWebhook(rawBody: string, headers: Headers): Promise<WebhookEvent | null>;
}

// ─── Helpers shared by the implementations ──────────────────────────────────

export type Json = Record<string, unknown>;
export const str = (value: unknown): string | null => (typeof value === "string" && value ? value : null);
export const obj = (value: unknown): Json => (value && typeof value === "object" ? (value as Json) : {});
export const unixToIso = (seconds: unknown): string | null =>
  typeof seconds === "number" ? new Date(seconds * 1000).toISOString() : null;

/** fetch → JSON, throwing with the provider's message on a non-2xx response. */
export async function requestJson(provider: string, url: string, init: RequestInit): Promise<Json> {
  const response = await fetch(url, { ...init, cache: "no-store" });
  const json = obj(await response.json().catch(() => ({})));
  if (!response.ok) {
    const error = obj(json.error);
    const message = str(error.message) ?? str(json.message) ?? str(json.error_description) ?? response.status;
    throw new Error(`${provider} ${url} failed: ${message}`);
  }
  return json;
}
