import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { toCsv } from "@/lib/csv";
import { donationStats } from "@/lib/donation-stats";
import { feeToCover, formatMoney, gatewayFee, toMajor, toMinor, usdToNgnMinor } from "@/lib/payments/money";
import { isValidPaystackSignature } from "@/lib/payments/paystack";
import { isValidStripeSignature } from "@/lib/payments/stripe";
import { verificationOutcome } from "@/lib/payments/verification";
import { donationSchema } from "@/lib/validation/donation";

describe("money", () => {
  it("converts between major and minor units without float drift", () => {
    expect(toMinor(19.99)).toBe(1999);
    expect(toMinor(2500)).toBe(250_000);
    expect(toMajor(250_000)).toBe(2500);
  });

  it("formats naira and dollars", () => {
    expect(formatMoney(250_000, "NGN")).toBe("₦2,500");
    expect(formatMoney(2550, "USD")).toBe("$25.50");
    expect(formatMoney(13_960, "NGN")).toBe("₦139.60");
  });

  it("applies Paystack pricing (3.9% + about 10¢)", () => {
    expect(gatewayFee(10_000, "USD", "paystack")).toBe(400); // $100 → $3.90 + 10¢
  });

  it("converts dollars to naira at the admin's rate, in whole naira", () => {
    expect(usdToNgnMinor(5_000, 1_500)).toBe(7_500_000); // $50 → ₦75,000
    expect(usdToNgnMinor(2_612, 1_537.5)).toBe(4_016_000); // $26.12 → ₦40,159.5 → ₦40,160
  });

  it("applies Stripe pricing", () => {
    expect(gatewayFee(10_000, "USD", "stripe")).toBe(320); // $100 → $2.90 + 30¢
  });

  it.each([
    [100, "USD", "paystack"],
    [5_000, "USD", "paystack"],
    [50_000, "USD", "paystack"],
    [100, "USD", "stripe"],
    [2_500, "USD", "stripe"],
    [10_000, "USD", "stripe"],
    [250_000, "NGN", "stripe"],
  ] as const)(
    "feeToCover(%i %s via %s) leaves the organisation at least the full amount",
    (amount, currency, gateway) => {
      const fee = feeToCover(amount, currency, gateway);
      expect(amount + fee - gatewayFee(amount + fee, currency, gateway)).toBeGreaterThanOrEqual(amount);
      // ...and is not more than a cent over.
      expect(amount + fee - 1 - gatewayFee(amount + fee - 1, currency, gateway)).toBeLessThan(amount);
    },
  );
});

describe("Paystack webhook signature", () => {
  const key = "sk_test_abc";
  const body = JSON.stringify({ event: "charge.success", data: { reference: "DON-1" } });
  const sign = (text: string) => createHmac("sha512", key).update(text).digest("hex");

  it("accepts the correct signature", () => {
    expect(isValidPaystackSignature(body, sign(body), key)).toBe(true);
  });
  it("rejects a tampered body, a wrong or missing signature", () => {
    expect(isValidPaystackSignature(body.replace("DON-1", "DON-2"), sign(body), key)).toBe(false);
    expect(isValidPaystackSignature(body, sign("other"), key)).toBe(false);
    expect(isValidPaystackSignature(body, "abc", key)).toBe(false);
    expect(isValidPaystackSignature(body, null, key)).toBe(false);
  });
});

describe("Stripe webhook signature", () => {
  const secret = "whsec_test";
  const body = JSON.stringify({
    type: "checkout.session.completed",
    data: { object: { client_reference_id: "DON-1" } },
  });
  const now = 1_800_000_000_000;
  const t = now / 1000;
  const sign = (text: string, time = t) =>
    `t=${time},v1=${createHmac("sha256", secret).update(`${time}.${text}`).digest("hex")}`;

  it("accepts the correct signature", () => {
    expect(isValidStripeSignature(body, sign(body), secret, now)).toBe(true);
  });
  it("rejects a tampered body, a wrong, stale or missing signature", () => {
    expect(isValidStripeSignature(body.replace("DON-1", "DON-2"), sign(body), secret, now)).toBe(false);
    expect(isValidStripeSignature(body, sign("other"), secret, now)).toBe(false);
    expect(isValidStripeSignature(body, sign(body, t - 600), secret, now)).toBe(false);
    expect(isValidStripeSignature(body, "t=1,v1=abc", secret, now)).toBe(false);
    expect(isValidStripeSignature(body, null, secret, now)).toBe(false);
  });
});

describe("verificationOutcome", () => {
  const expected = { total: 510_000, currency: "NGN" };
  it("is successful only when status, amount and currency all match", () => {
    expect(verificationOutcome(expected, { status: "success", amount: 510_000, currency: "NGN" })).toBe("successful");
  });
  it("flags an amount or currency mismatch even when the gateway says success", () => {
    expect(verificationOutcome(expected, { status: "success", amount: 10_000, currency: "NGN" })).toBe("mismatch");
    expect(verificationOutcome(expected, { status: "success", amount: 510_000, currency: "USD" })).toBe("mismatch");
  });
  it("keeps abandoned and pending transactions pending", () => {
    expect(verificationOutcome(expected, { status: "abandoned", amount: 0, currency: "NGN" })).toBe("pending");
    expect(verificationOutcome(expected, { status: "pending", amount: 0, currency: "NGN" })).toBe("pending");
    expect(verificationOutcome(expected, { status: "failed", amount: 0, currency: "NGN" })).toBe("failed");
  });
});

describe("donation validation", () => {
  const schema = donationSchema(100);
  const valid = {
    type: "one_time",
    kind: "cash",
    inKindCategory: null,
    causeId: null,
    name: "Ada Obi",
    email: "ada@example.org",
    phone: "",
    currency: "NGN",
    amount: 500,
    anonymous: false,
    coverFee: true,
    method: "paystack",
  };
  it("accepts a valid donation", () => {
    expect(schema.safeParse(valid).success).toBe(true);
  });
  it("enforces the NGN minimum from settings and a $1 USD minimum", () => {
    expect(schema.safeParse({ ...valid, amount: 99 }).success).toBe(false);
    expect(schema.safeParse({ ...valid, currency: "USD", amount: 1 }).success).toBe(true);
    expect(schema.safeParse({ ...valid, currency: "USD", amount: 0.5 }).success).toBe(false);
  });
  it("rejects unknown currencies and donation types", () => {
    expect(schema.safeParse({ ...valid, currency: "EUR" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, type: "weekly" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, method: "bogus" }).success).toBe(false);
  });
  it("requires a category for in-kind gifts", () => {
    expect(schema.safeParse({ ...valid, kind: "in_kind" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, kind: "in_kind", inKindCategory: "clothing" }).success).toBe(true);
    expect(schema.safeParse({ ...valid, kind: "in_kind", inKindCategory: "toys" }).success).toBe(false);
  });
});

describe("toCsv", () => {
  it("quotes commas, quotes and newlines", () => {
    expect(
      toCsv(
        ["a", "b"],
        [
          ["x,y", 'say "hi"'],
          [null, "line\nbreak"],
        ],
      ),
    ).toBe('a,b\r\n"x,y","say ""hi"""\r\n,"line\nbreak"');
  });
});

describe("donationStats", () => {
  const now = new Date("2026-12-15T12:00:00Z");
  const rows = [
    { amount: 500_000, currency: "USD", email: "a@x.org", paidAt: "2026-12-01T10:00:00Z", cause: "Water" },
    { amount: 200_000, currency: "USD", email: "B@x.org", paidAt: "2026-03-01T10:00:00Z", cause: "School" },
    { amount: 100_000, currency: "USD", email: "b@x.org", paidAt: "2025-06-01T10:00:00Z", cause: "Water" },
    { amount: 2_500, currency: "NGN", email: "c@x.org", paidAt: "2026-12-02T10:00:00Z", cause: "Water" },
  ];
  const stats = donationStats(rows, now);

  it("totals USD by month, year and all time, keeping old NGN separate", () => {
    expect(stats.thisMonth).toBe(500_000);
    expect(stats.thisYear).toBe(700_000);
    expect(stats.allTime).toBe(800_000);
    expect(stats.ngnAllTime).toBe(2_500);
  });
  it("counts unique donors case-insensitively", () => {
    expect(stats.donors).toBe(3);
  });
  it("returns 12 months for the chart and ranks causes", () => {
    expect(stats.byMonth).toHaveLength(12);
    expect(stats.byMonth.at(-1)).toEqual({ month: "2026-12", amount: 5000 });
    expect(stats.topCauses[0]).toEqual({ cause: "Water", amount: 600_000 });
  });
});
