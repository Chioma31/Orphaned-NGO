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

/** Used until an admin sets the rate in Site settings → Donations. */
export const DEFAULT_USD_NGN_RATE = 1500;

/** Cents → kobo at `rate` naira per dollar, rounded to whole naira. */
export const usdToNgnMinor = (cents: number, rate: number): number => Math.round((cents * rate) / 100) * 100;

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
 * Paystack (dollar donations charged in naira, mostly on foreign cards): 3.9% + ₦100 (about 10¢). Stripe (switched off): 2.9% + 30¢. Update if your rates change.
 */
type Pricing = { rate: number; flat: number; cap?: number; waiveFlatBelow?: number };
const PRICING: Record<GatewayName, Partial<Record<Currency, Pricing>>> = {
  paystack: { USD: { rate: 0.039, flat: 10 } },
  stripe: { USD: { rate: 0.029, flat: 30 }, NGN: { rate: 0.044, flat: 10_000 } },
};

function pricing(gateway: GatewayName, currency: Currency): Pricing {
  return PRICING[gateway][currency] ?? { rate: 0, flat: 0 };
}

/** The fee the gateway charges on a payment of `total`. */
export function gatewayFee(total: number, currency: Currency, gateway: GatewayName): number {
  const p = pricing(gateway, currency);
  const flat = p.waiveFlatBelow !== undefined && total < p.waiveFlatBelow ? 0 : p.flat;
  const fee = Math.ceil(total * p.rate) + flat;
  return p.cap !== undefined ? Math.min(fee, p.cap) : fee;
}

/**
 * The fee to add so that, after the gateway's cut, the organisation receives
 * exactly `amount`. Rounds up, so the organisation never receives less.
 */
export function feeToCover(amount: number, currency: Currency, gateway: GatewayName): number {
  const p = pricing(gateway, currency);
  let total = Math.ceil((amount + p.flat) / (1 - p.rate));
  if (p.cap !== undefined) total = Math.min(total, amount + p.cap);
  const withoutFlat = Math.ceil(amount / (1 - p.rate));
  if (p.waiveFlatBelow !== undefined && withoutFlat < p.waiveFlatBelow) total = Math.min(total, withoutFlat);
  // Rounding can leave the result a cent off; nudge until it is the smallest total that covers the fee.
  const covers = (t: number) => t - gatewayFee(t, currency, gateway) >= amount;
  while (!covers(total)) total += 1;
  while (total > amount && covers(total - 1)) total -= 1;
  return total - amount;
}
