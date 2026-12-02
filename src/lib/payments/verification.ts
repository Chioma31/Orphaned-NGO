import type { VerifiedTransaction } from "./gateway";

export type VerificationOutcome = "successful" | "failed" | "mismatch" | "pending";

/**
 * What a gateway verification means for a donation we recorded.
 *
 * A payment only counts as successful when the gateway says "success" AND the
 * amount and currency match what our server asked for. The amount in the
 * browser is never trusted. "abandoned" stays pending: the donor may still
 * pay, and the hourly re-verify job marks it abandoned after 24 hours.
 */
export function verificationOutcome(
  expected: { total: number; currency: string },
  tx: Pick<VerifiedTransaction, "status" | "amount" | "currency">,
): VerificationOutcome {
  switch (tx.status) {
    case "success":
      return tx.amount === expected.total && tx.currency === expected.currency ? "successful" : "mismatch";
    case "failed":
      return "failed";
    default:
      return "pending";
  }
}
