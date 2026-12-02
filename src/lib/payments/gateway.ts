import type { Currency } from "./money";

/*
 * What the donation services need from a payment provider. Paystack is the
 * only implementation today; Flutterwave can be added as a second one
 * without touching the services.
 */

export interface InitializeInput {
  reference: string;
  email: string;
  /** Minor units. */
  amount: number;
  currency: Currency;
  callbackUrl: string;
  /** Monthly donations: the provider's plan code. */
  planCode?: string;
  metadata: Record<string, unknown>;
}

export interface InitializedTransaction {
  accessCode: string;
  authorizationUrl: string;
}

export type TransactionStatus = "success" | "failed" | "abandoned" | "pending";

export interface VerifiedTransaction {
  reference: string;
  status: TransactionStatus;
  /** Minor units actually charged. */
  amount: number;
  currency: string;
  paidAt: string | null;
  channel: string | null;
  cardBrand: string | null;
  cardLast4: string | null;
  customerEmail: string | null;
  planCode: string | null;
  gatewayResponse: string | null;
}

export interface WebhookEvent {
  event: string;
  reference: string | null;
  planCode: string | null;
  customerEmail: string | null;
  subscriptionCode: string | null;
  /** The full event body, kept in the payment-events log. */
  raw: Record<string, unknown>;
}

export interface PaymentGateway {
  readonly name: string;
  initialize(input: InitializeInput): Promise<InitializedTransaction>;
  verify(reference: string): Promise<VerifiedTransaction>;
  /** Find or create the monthly plan for this amount; returns its code. */
  monthlyPlan(amount: number, currency: Currency): Promise<string>;
  /** Check the webhook signature, then parse the event (null when the signature is invalid). */
  parseWebhook(rawBody: string, signature: string | null): WebhookEvent | null;
}
