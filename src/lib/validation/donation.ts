import { z } from "zod";
import { IN_KIND_CATEGORIES, keysOf } from "@/content/options";
import { GATEWAYS } from "../payments/gateway";
import { CURRENCIES, type Currency } from "../payments/money";
import { email, optionalPhone, personName } from "./fields";

/** Smallest donation in major units. NGN comes from Site settings; USD is fixed. */
export function minimumAmount(currency: Currency, minNgn: number): number {
  return currency === "NGN" ? minNgn : 1;
}

/**
 * The donate form, shared by the browser and /api/donations/initialize.
 * `amount` is in major units (naira/dollars); the server converts to kobo/cents.
 */
export function donationSchema(minNgn: number) {
  return z
    .object({
      type: z.enum(["one_time", "monthly"]),
      kind: z.enum(["cash", "in_kind"]),
      inKindCategory: z.enum(keysOf(IN_KIND_CATEGORIES)).nullable(),
      causeId: z.number().int().positive().nullable(),
      fundraiserId: z.number().int().positive().nullable().optional(),
      name: personName,
      email,
      phone: optionalPhone,
      currency: z.enum(CURRENCIES),
      method: z.enum(GATEWAYS),
      amount: z.number({ error: "Please enter an amount." }).positive("Please enter an amount.").max(100_000_000),
      anonymous: z.boolean(),
      coverFee: z.boolean(),
    })
    .refine((data) => data.kind === "cash" || data.inKindCategory !== null, {
      path: ["inKindCategory"],
      error: "Please choose what your gift is for.",
    })
    .refine((data) => data.amount >= minimumAmount(data.currency, minNgn), {
      path: ["amount"],
      error: "This amount is below the minimum donation.",
    });
}

export type DonationInput = z.infer<ReturnType<typeof donationSchema>>;
