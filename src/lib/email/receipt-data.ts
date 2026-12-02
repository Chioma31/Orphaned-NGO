import { formatDate } from "@/lib/format";
import { formatMoney, type Currency } from "@/lib/payments/money";
import type { Donation } from "@/payload-types";

/** Everything a receipt shows, in display form. Used by the email, the PDF and the admin notice. */
export interface ReceiptData {
  orgName: string;
  orgAddress: string;
  orgEmail: string;
  siteUrl: string;
  donorName: string;
  donorEmail: string;
  amount: string;
  fee: string | null;
  total: string;
  date: string;
  reference: string;
  cause: string;
  type: "One-time" | "Monthly";
}

export function toReceiptData(
  donation: Donation,
  org: { orgName: string; address: string; email: string },
  siteUrl: string,
): ReceiptData {
  const currency = donation.currency as Currency;
  const fee = donation.fee ?? 0;
  const cause = typeof donation.cause === "object" && donation.cause ? donation.cause.title : "Where needed most";
  return {
    orgName: org.orgName,
    orgAddress: org.address,
    orgEmail: org.email,
    siteUrl,
    donorName: donation.donorName,
    donorEmail: donation.email,
    amount: formatMoney(donation.amount, currency),
    fee: fee > 0 ? formatMoney(fee, currency) : null,
    total: formatMoney(donation.amount + fee, currency),
    date: formatDate(donation.payment?.paidAt ?? donation.createdAt),
    reference: donation.reference,
    cause,
    type: donation.type === "monthly" ? "Monthly" : "One-time",
  };
}

/** Label/value rows shared by the email and PDF so they always match. */
export function receiptRows(data: ReceiptData): [label: string, value: string][] {
  return [
    ["Donation", data.amount],
    ...(data.fee ? [["Transaction fee covered", data.fee] as [string, string]] : []),
    ["Total paid", data.total],
    ["Date", data.date],
    ["Type", data.type],
    ["Cause", data.cause],
    ["Reference", data.reference],
  ];
}
