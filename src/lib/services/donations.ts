import "server-only";
import { IN_KIND_CATEGORIES } from "@/content/options";
import { ulid } from "ulid";
import { env } from "@/env";
import type { Donation } from "@/payload-types";
import { site } from "@/content/site";
import { getGateway } from "../payments";
import type { GatewayName, VerifiedTransaction, WebhookAction, WebhookEvent } from "../payments/gateway";
import { DEFAULT_USD_NGN_RATE, feeToCover, toMinor, usdToNgnMinor, type Currency } from "../payments/money";
import { getSettings } from "../data";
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

function requireGateway(name: string | null | undefined) {
  const gateway = getGateway(name);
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

/** What the gateway should have charged: the converted naira amount, or the donation itself. */
function expectedCharge(donation: Donation) {
  return {
    total: donation.payment?.chargedAmount ?? donation.amount + (donation.fee ?? 0),
    currency: donation.payment?.chargedCurrency ?? donation.currency,
  };
}

/** The payment fields we keep from a verified transaction (never full card data). */
function paymentDetails(donation: Donation, tx: VerifiedTransaction): Donation["payment"] {
  return {
    ...donation.payment,
    channel: tx.channel,
    paidAt: tx.paidAt,
    cardBrand: tx.cardBrand,
    cardLast4: tx.cardLast4,
    subscriptionCode: tx.subscriptionCode ?? donation.payment?.subscriptionCode,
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
  const gateway = requireGateway(input.method);
  const payload = await getPayload();

  if (!gateway.currencies.includes(input.currency)) {
    throw new DonationError(`This payment method does not accept ${input.currency}.`);
  }
  if (input.type === "monthly" && !gateway.supportsMonthly) {
    throw new DonationError("Monthly donations are by card only. Please choose card.");
  }
  const fundraiser = input.fundraiserId
    ? await payload.findByID({ collection: "fundraisers", id: input.fundraiserId, depth: 0, disableErrors: true })
    : null;
  if (input.fundraiserId && fundraiser?.status !== "active") {
    throw new DonationError("This fundraiser has ended. Please choose another way to give.");
  }
  // A fundraiser tied to a project also counts towards that project.
  const fundraiserProject = typeof fundraiser?.project === "object" ? fundraiser.project?.id : fundraiser?.project;
  const causeId = input.causeId ?? fundraiserProject ?? null;
  const cause = causeId
    ? await payload.findByID({ collection: "projects", id: causeId, depth: 0, disableErrors: true })
    : null;
  if (input.causeId && !cause?.acceptsDonations) throw new DonationError("Please choose another cause.");

  const amount = toMinor(input.amount);
  const fee = input.coverFee ? feeToCover(amount, input.currency, gateway.name) : 0;
  const reference = `DON-${ulid()}`;

  // Paystack: the donor picks dollars, the charge is in naira at the admin's rate.
  let charge = { amount: amount + fee, currency: input.currency, rate: null as number | null };
  if (gateway.chargeCurrency && gateway.chargeCurrency !== input.currency) {
    if (input.currency !== "USD" || gateway.chargeCurrency !== "NGN") {
      throw new DonationError(`This payment method does not accept ${input.currency}.`);
    }
    const rate = (await getSettings()).donations?.usdToNgnRate || DEFAULT_USD_NGN_RATE;
    charge = { amount: usdToNgnMinor(amount + fee, rate), currency: "NGN", rate };
  }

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
      kind: input.kind,
      inKindCategory: input.kind === "in_kind" ? input.inKindCategory : null,
      fundraiser: fundraiser?.id,
      payment: {
        gateway: gateway.name,
        chargedAmount: charge.amount,
        chargedCurrency: charge.currency,
        exchangeRate: charge.rate,
      },
    },
    overrideAccess: true,
  });

  try {
    const transaction = await gateway.initialize({
      reference,
      email: input.email,
      amount: charge.amount,
      currency: charge.currency,
      monthly: input.type === "monthly",
      description: `${input.type === "monthly" ? "Monthly donation" : "Donation"} to ${site.name}: ${fundraiser?.title ?? cause?.title ?? "Where needed most"}${input.kind === "in_kind" && input.inKindCategory ? ` (in kind: ${IN_KIND_CATEGORIES[input.inKindCategory]})` : ""}`,
      returnUrl: `${env.NEXT_PUBLIC_SITE_URL}/api/donations/verify?reference=${reference}`,
      cancelUrl: `${env.NEXT_PUBLIC_SITE_URL}/donate/failed?ref=${reference}`,
    });
    await updateDonation(donation.id, { payment: { ...donation.payment, providerRef: transaction.providerRef } });
    return { reference, redirectUrl: transaction.redirectUrl, accessCode: transaction.accessCode ?? null };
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
  if (!donation || donation.status === "successful" || !donation.payment?.providerRef) return donation;

  const tx = await requireGateway(donation.payment.gateway).verify(donation.payment.providerRef);
  const expected = expectedCharge(donation);
  const outcome = verificationOutcome(expected, tx);
  if (outcome === "pending") return donation;

  if (outcome === "mismatch") {
    (await getPayload()).logger.error(
      `Donation ${reference}: gateway reported ${tx.amount} ${tx.currency}, expected ${expected.total} ${expected.currency}`,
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

/** A monthly renewal: record it as a new donation, copied from the original. */
async function recordRenewal(gateway: GatewayName, action: Extract<WebhookAction, { kind: "renewal" }>) {
  if (await findByReference(action.reference)) return; // already recorded (webhook retry)
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "donations",
    where: { type: { equals: "monthly" }, "payment.subscriptionCode": { equals: action.subscriptionCode } },
    sort: "createdAt",
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const original = docs[0];
  if (!original) return;
  if (verificationOutcome(expectedCharge(original), action.tx) !== "successful") return;

  const renewal = await payload.create({
    collection: "donations",
    data: {
      reference: action.reference,
      status: "successful",
      donorName: original.donorName,
      email: original.email,
      phone: original.phone,
      amount: original.amount,
      fee: original.fee,
      currency: original.currency,
      type: "monthly",
      cause: original.cause,
      anonymous: original.anonymous,
      kind: original.kind,
      inKindCategory: original.inKindCategory,
      fundraiser: original.fundraiser,
      payment: { ...paymentDetails(original, action.tx), gateway, providerRef: action.reference },
    },
    depth: 1,
    overrideAccess: true,
  });
  await sendReceiptOnce(renewal);
}

/**
 * Handle an authentic webhook. Every event is logged in payment-events; only
 * the ones that change a donation are acted on. Idempotent: repeats are safe.
 */
export async function handleWebhook(gateway: GatewayName, event: WebhookEvent): Promise<void> {
  const payload = await getPayload();
  const action = event.action;
  const log = await payload.create({
    collection: "payment-events",
    data: { gateway, event: event.event, reference: action?.reference, payload: event.raw },
    overrideAccess: true,
  });

  if (action?.kind === "confirm") await confirmDonation(action.reference);
  else if (action?.kind === "renewal") await recordRenewal(gateway, action);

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
