import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { toCsv } from "@/lib/csv";
import { donationStats } from "@/lib/donation-stats";
import { feeToCover, formatMoney, gatewayFee, toMajor, toMinor } from "@/lib/payments/money";
import { isValidSignature } from "@/lib/payments/signature";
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

  it("applies Paystack NGN pricing: 1.5%, +₦100 from ₦2,500, capped at ₦2,000", () => {
    expect(gatewayFee(100_000, "NGN")).toBe(1_500); // ₦1,000 → ₦15
    expect(gatewayFee(250_000, "NGN")).toBe(13_750); // ₦2,500 → ₦37.50 + ₦100
    expect(gatewayFee(50_000_000, "NGN")).toBe(200_000); // capped at ₦2,000
  });

  it.each([50_000, 100_000, 245_000, 250_000, 1_000_000, 20_000_000])(
    "feeToCover(%i) leaves the organisation at least the full amount",
    (amount) => {
      const fee = feeToCover(amount, "NGN");
      expect(amount + fee - gatewayFee(amount + fee, "NGN")).toBeGreaterThanOrEqual(amount);
      // ...and is not more than a kobo over.
      expect(amount + fee - 1 - gatewayFee(amount + fee - 1, "NGN")).toBeLessThan(amount);
    },
  );
});

describe("webhook signature", () => {
  const secret = "sk_test_secret";
  const body = JSON.stringify({ event: "charge.success", data: { reference: "DON-1" } });
  const sign = (text: string) => createHmac("sha512", secret).update(text).digest("hex");

  it("accepts the correct signature", () => {
    expect(isValidSignature(body, sign(body), secret)).toBe(true);
  });
  it("rejects a tampered body, a wrong or missing signature", () => {
    expect(isValidSignature(body.replace("DON-1", "DON-2"), sign(body), secret)).toBe(false);
    expect(isValidSignature(body, sign("other"), secret)).toBe(false);
    expect(isValidSignature(body, "abc", secret)).toBe(false);
    expect(isValidSignature(body, null, secret)).toBe(false);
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
    causeId: null,
    name: "Ada Obi",
    email: "ada@example.org",
    phone: "",
    currency: "NGN",
    amount: 500,
    anonymous: false,
    coverFee: true,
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
    { amount: 500_000, currency: "NGN", email: "a@x.org", paidAt: "2026-12-01T10:00:00Z", cause: "Water" },
    { amount: 200_000, currency: "NGN", email: "B@x.org", paidAt: "2026-03-01T10:00:00Z", cause: "School" },
    { amount: 100_000, currency: "NGN", email: "b@x.org", paidAt: "2025-06-01T10:00:00Z", cause: "Water" },
    { amount: 2_500, currency: "USD", email: "c@x.org", paidAt: "2026-12-02T10:00:00Z", cause: "Water" },
  ];
  const stats = donationStats(rows, now);

  it("totals NGN by month, year and all time, keeping USD separate", () => {
    expect(stats.thisMonth).toBe(500_000);
    expect(stats.thisYear).toBe(700_000);
    expect(stats.allTime).toBe(800_000);
    expect(stats.usdAllTime).toBe(2_500);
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
