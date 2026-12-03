import "server-only";
import { getServerEnv } from "@/env";
import { site } from "@/content/site";
import type { GatewayName, PaymentGateway } from "./gateway";
import { createPaypalGateway } from "./paypal";
import { createStripeGateway } from "./stripe";

let gateways: Partial<Record<GatewayName, PaymentGateway>> | undefined;

/** The gateways whose keys are set, built once. */
function configured(): Partial<Record<GatewayName, PaymentGateway>> {
  if (gateways) return gateways;
  const env = getServerEnv();
  gateways = {};
  if (env.STRIPE_SECRET_KEY) {
    gateways.stripe = createStripeGateway(env.STRIPE_SECRET_KEY, env.STRIPE_WEBHOOK_SECRET);
  }
  if (env.PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET) {
    gateways.paypal = createPaypalGateway({
      clientId: env.PAYPAL_CLIENT_ID,
      clientSecret: env.PAYPAL_CLIENT_SECRET,
      webhookId: env.PAYPAL_WEBHOOK_ID,
      mode: env.PAYMENTS_MODE,
      brandName: site.name,
    });
  }
  return gateways;
}

export function getGateway(name: string | null | undefined): PaymentGateway | null {
  return configured()[name as GatewayName] ?? null;
}

/** What the donate form may offer: gateway names with their limits. */
export function enabledGateways() {
  return Object.values(configured()).map(({ name, supportsMonthly, currencies }) => ({
    name,
    supportsMonthly,
    currencies: [...currencies],
  }));
}
