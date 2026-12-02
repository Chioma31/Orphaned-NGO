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
 * Paystack pricing (Nigeria): local cards/transfers 1.5% + ₦100, with the
 * ₦100 waived under ₦2,500 and the total fee capped at ₦2,000. International
 * (USD) payments are approximated as 3.9% with no flat fee or cap.
 * Check https://paystack.com/pricing if these change.
 */
const PRICING = {
  NGN: { rate: 0.015, flat: 10_000, flatFrom: 250_000, cap: 200_000 },
  USD: { rate: 0.039, flat: 0, flatFrom: 0, cap: Number.POSITIVE_INFINITY },
} as const;

/** The fee Paystack charges on a payment of `total`. */
export function gatewayFee(total: number, currency: Currency): number {
  const p = PRICING[currency];
  const fee = Math.ceil(total * p.rate) + (total >= p.flatFrom ? p.flat : 0);
  return Math.min(fee, p.cap);
}

/**
 * The fee to add so that, after Paystack's cut, the organisation receives
 * exactly `amount`. Rounds up, so the organisation never receives less.
 */
export function feeToCover(amount: number, currency: Currency): number {
  const p = PRICING[currency];
  let total = Math.ceil((amount + p.flat) / (1 - p.rate));
  if (total < p.flatFrom) total = Math.ceil(amount / (1 - p.rate));
  if (total - amount > p.cap) total = amount + p.cap;
  // Rounding can leave the result a kobo short; nudge up until it covers the fee.
  while (total - gatewayFee(total, currency) < amount) total += 1;
  return total - amount;
}
