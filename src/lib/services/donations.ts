import "server-only";
import { ulid } from "ulid";
import { env } from "@/env";
import type { Donation } from "@/payload-types";
import { getSettings } from "../data";
import type { VerifiedTransaction, WebhookEvent } from "../payments/gateway";
import { feeToCover, toMinor, type Currency } from "../payments/money";
import { getGateway } from "../payments/paystack";
import { verificationOutcome } from "../payments/verification";
import { getPayload } from "../payload";
import type { DonationInput } from "../validation/donation";
import { sendReceiptOnce } from "./receipts";

/** An error whose message is safe to show the donor. */
export class DonationError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

const PENDING_RECHECK_MS = 30 * 60 * 1000;
const ABANDON_AFTER_MS = 24 * 60 * 60 * 1000;

function requireGateway() {
  const gateway = getGateway();
  if (!gateway) throw new DonationError("Online donations are not available right now. Please try again later.", 503);
  return gateway;
}

async function findByReference(reference: string): Promise<Donation | null> {
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "donations",
    where: { reference: { equals: reference } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  });
  return docs[0] ?? null;
}

async function updateDonation(id: number, data: Partial<Donation>): Promise<Donation> {
  const payload = await getPayload();
  return payload.update({ collection: "donations", id, data, depth: 1, overrideAccess: true });
}

/** The payment fields we keep from a verified transaction (never full card data). */
function paymentDetails(donation: Donation, tx: VerifiedTransaction): Donation["payment"] {
  return {
    ...donation.payment,
    channel: tx.channel,
    paidAt: tx.paidAt,
    cardBrand: tx.cardBrand,
    cardLast4: tx.cardLast4,
    gatewayResponse: { status: tx.status, message: tx.gatewayResponse, amount: tx.amount, currency: tx.currency },
  };
}

// ─── Start ──────────────────────────────────────────────────────────────────

/**
 * Record a pending donation and open a transaction with the gateway.
 * Amounts are recomputed here from the validated input; nothing the browser
 * says about fees or totals is used.
 */
export async function startDonation(input: DonationInput) {
  const gateway = requireGateway();
  const payload = await getPayload();
  const settings = await getSettings();

  if (input.currency === "USD" && !settings.donations?.usdEnabled) {
    throw new DonationError("Donations in USD are not available.");
  }
  const cause = input.causeId
    ? await payload.findByID({ collection: "projects", id: input.causeId, depth: 0, disableErrors: true })
    : null;
  if (input.causeId && !cause?.acceptsDonations) throw new DonationError("Please choose another cause.");

  const amount = toMinor(input.amount);
  const fee = input.coverFee ? feeToCover(amount, input.currency) : 0;
  const reference = `DON-${ulid()}`;
  const planCode = input.type === "monthly" ? await gateway.monthlyPlan(amount + fee, input.currency) : undefined;

  const donation = await payload.create({
    collection: "donations",
    data: {
      reference,
      status: "pending",
      donorName: input.name,
      email: input.email,
      phone: input.phone || undefined,
      amount,
      fee,
      currency: input.currency,
      type: input.type,
      cause: cause?.id,
      anonymous: input.anonymous,
      payment: { gateway: gateway.name, planCode },
    },
    overrideAccess: true,
  });

  try {
    const transaction = await gateway.initialize({
      reference,
      email: input.email,
      amount: amount + fee,
      currency: input.currency,
      callbackUrl: `${env.NEXT_PUBLIC_SITE_URL}/api/donations/verify`,
      planCode,
      metadata: {
        donation_reference: reference,
        cause: cause?.title ?? "Where needed most",
        anonymous: input.anonymous,
      },
    });
    return { reference, ...transaction };
  } catch (error) {
    // The donor never reached the payment page: close the record now rather than leave it pending.
    await updateDonation(donation.id, { status: "failed" });
    throw error;
  }
}

// ─── Confirm ────────────────────────────────────────────────────────────────

/**
 * Ask the gateway for the real status of a donation and record it.
 * Safe to call many times (redirect, webhook, cron): a successful donation is
 * returned unchanged, and the receipt is sent at most once.
 */
export async function confirmDonation(reference: string): Promise<Donation | null> {
  const donation = await findByReference(reference);
  if (!donation || donation.status === "successful") return donation;

  const tx = await requireGateway().verify(reference);
  const outcome = verificationOutcome(
    { total: donation.amount + (donation.fee ?? 0), currency: donation.currency },
    tx,
  );
  if (outcome === "pending") return donation;

  if (outcome === "mismatch") {
    (await getPayload()).logger.error(
      `Donation ${reference}: gateway reported ${tx.amount} ${tx.currency}, expected ${donation.amount + (donation.fee ?? 0)} ${donation.currency}`,
    );
  }
  const updated = await updateDonation(donation.id, {
    status: outcome === "successful" ? "successful" : "failed",
    payment: paymentDetails(donation, tx),
  });
  if (updated.status === "successful") await sendReceiptOnce(updated);
  return updated;
}

// ─── Webhooks ───────────────────────────────────────────────────────────────

/** The original monthly donation a subscription event or renewal belongs to. */
async function findMonthlyDonation(event: WebhookEvent): Promise<Donation | null> {
  if (!event.planCode || !event.customerEmail) return null;
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "donations",
    where: {
      type: { equals: "monthly" },
      email: { equals: event.customerEmail },
      "payment.planCode": { equals: event.planCode },
    },
    sort: "createdAt",
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  return docs[0] ?? null;
}

/** A monthly renewal charge has a new reference: record it as a new donation. */
async function recordRenewal(event: WebhookEvent, reference: string): Promise<void> {
  const original = await findMonthlyDonation(event);
  if (!original) return;
  const tx = await requireGateway().verify(reference);
  const total = original.amount + (original.fee ?? 0);
  if (verificationOutcome({ total, currency: original.currency }, tx) !== "successful") return;

  const payload = await getPayload();
  const renewal = await payload.create({
    collection: "donations",
    data: {
      reference,
      status: "successful",
      donorName: original.donorName,
      email: original.email,
      phone: original.phone,
      amount: original.amount,
      fee: original.fee,
      currency: original.currency,
      type: "monthly",
      cause: typeof original.cause === "object" ? original.cause?.id : original.cause,
      anonymous: original.anonymous,
      payment: paymentDetails(original, tx),
    },
    depth: 1,
    overrideAccess: true,
  });
  await sendReceiptOnce(renewal);
}

/**
 * Handle a verified webhook. Every event is logged in payment-events; only
 * the ones that change a donation are acted on. Idempotent: repeats are safe.
 */
export async function handleWebhook(event: WebhookEvent): Promise<void> {
  const payload = await getPayload();
  const log = await payload.create({
    collection: "payment-events",
    data: { gateway: requireGateway().name, event: event.event, reference: event.reference, payload: event.raw },
    overrideAccess: true,
  });

  if (event.event === "charge.success" && event.reference) {
    const known = await findByReference(event.reference);
    if (known) await confirmDonation(event.reference);
    else await recordRenewal(event, event.reference);
  } else if (event.event === "subscription.create" && event.subscriptionCode) {
    const donation = await findMonthlyDonation(event);
    if (donation) {
      await updateDonation(donation.id, { payment: { ...donation.payment, subscriptionCode: event.subscriptionCode } });
    }
  }
  // subscription.disable and invoice.payment_failed are kept in the log for the finance team.

  await payload.update({
    collection: "payment-events",
    id: log.id,
    data: { processedAt: new Date().toISOString() },
    overrideAccess: true,
  });
}

// ─── Scheduled re-check ─────────────────────────────────────────────────────

/**
 * Re-verify donations still pending after 30 minutes (the donor may have
 * closed the browser before the redirect), and mark those older than 24
 * hours abandoned.
 */
export async function reverifyPendingDonations(now = Date.now()) {
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "donations",
    where: {
      status: { equals: "pending" },
      createdAt: { less_than: new Date(now - PENDING_RECHECK_MS).toISOString() },
    },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });

  const result = { checked: docs.length, confirmed: 0, abandoned: 0, errors: 0 };
  for (const donation of docs) {
    try {
      const updated = await confirmDonation(donation.reference);
      if (updated?.status === "successful") result.confirmed += 1;
      else if (updated?.status === "pending" && Date.parse(donation.createdAt) < now - ABANDON_AFTER_MS) {
        await updateDonation(donation.id, { status: "abandoned" });
        result.abandoned += 1;
      }
    } catch (err) {
      result.errors += 1;
      payload.logger.error({ msg: `Re-verify failed for ${donation.reference}`, err });
    }
  }
  return result;
}

/** For the thank-you and failed pages: only what is safe to show anyone with the link. */
export async function getDonationSummary(reference: string) {
  const donation = await findByReference(reference);
  if (!donation) return null;
  return {
    reference: donation.reference,
    status: donation.status,
    amount: donation.amount,
    fee: donation.fee ?? 0,
    currency: donation.currency as Currency,
    type: donation.type,
    causeId: typeof donation.cause === "object" ? (donation.cause?.id ?? null) : (donation.cause ?? null),
  };
}
