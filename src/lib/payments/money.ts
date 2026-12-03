import type { GatewayName } from "./gateway";

/*
 * Money helpers shared by the donate form (client) and the payment services
 * (server). Amounts are stored and compared as integers in the minor unit
 * (kobo for NGN, cents for USD); major units appear only in the UI.
 */

export const CURRENCIES = ["NGN", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const toMinor = (major: number): number => Math.round(major * 100);
export const toMajor = (minor: number): number => minor / 100;

const formatters = new Map<string, Intl.NumberFormat>();

/** "₦2,500" for whole amounts, "₦139.60" / "$25.50" when there are kobo/cents. */
export function formatMoney(minor: number, currency: Currency): string {
  const decimals = minor % 100 === 0 ? 0 : 2;
  const key = `${currency}:${decimals}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    formatters.set(key, formatter);
  }
  return formatter.format(toMajor(minor));
}

/*
 * Standard pricing, used to gross up "cover the fee" donations:
 * Stripe 2.9% + 30¢ (US account; NGN cards are international: ~4.4% + ₦100),
 * PayPal 3.49% + 49¢. Charity rates are lower once approved, so this
 * slightly over-covers. Update if your rates change.
 */
const PRICING: Record<GatewayName, Partial<Record<Currency, { rate: number; flat: number }>>> = {
  stripe: { USD: { rate: 0.029, flat: 30 }, NGN: { rate: 0.044, flat: 10_000 } },
  paypal: { USD: { rate: 0.0349, flat: 49 } },
};

function pricing(gateway: GatewayName, currency: Currency) {
  return PRICING[gateway][currency] ?? { rate: 0, flat: 0 };
}

/** The fee the gateway charges on a payment of `total`. */
export function gatewayFee(total: number, currency: Currency, gateway: GatewayName): number {
  const p = pricing(gateway, currency);
  return Math.ceil(total * p.rate) + p.flat;
}

/**
 * The fee to add so that, after the gateway's cut, the organisation receives
 * exactly `amount`. Rounds up, so the organisation never receives less.
 */
export function feeToCover(amount: number, currency: Currency, gateway: GatewayName): number {
  const p = pricing(gateway, currency);
  let total = Math.ceil((amount + p.flat) / (1 - p.rate));
  // Rounding can leave the result a cent short; nudge up until it covers the fee.
  while (total - gatewayFee(total, currency, gateway) < amount) total += 1;
  return total - amount;
}
