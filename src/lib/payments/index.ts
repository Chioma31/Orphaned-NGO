import "server-only";
import { getServerEnv } from "@/env";
import type { GatewayName, PaymentGateway } from "./gateway";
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
