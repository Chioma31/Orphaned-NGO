import "server-only";
import { sql, type PostgresAdapter } from "@payloadcms/db-postgres";
import { render } from "react-email";
import { env } from "@/env";
import type { Donation } from "@/payload-types";
import { getSettings } from "../data";
import { toReceiptData } from "../email/receipt-data";
import { AdminNotice } from "../email/templates/AdminNotice";
import { DonationReceipt } from "../email/templates/DonationReceipt";
import { getPayload } from "../payload";
import { renderReceiptPdf } from "../pdf/ReceiptPdf";

/**
 * Atomically mark the receipt as sent. Returns false if it was already sent,
 * so the verify redirect and the webhook can both call `sendReceiptOnce`
 * at the same moment and the donor still gets exactly one email.
 */
async function claimReceipt(donationId: number, claim: boolean): Promise<boolean> {
  // Payload types `db` as the generic adapter; this project always uses the Postgres one.
  const db = (await getPayload()).db as unknown as PostgresAdapter;
  const result = await db.drizzle.execute(
    claim
      ? sql`UPDATE donations SET receipt_sent_at = now() WHERE id = ${donationId} AND receipt_sent_at IS NULL RETURNING id`
      : sql`UPDATE donations SET receipt_sent_at = NULL WHERE id = ${donationId} RETURNING id`,
  );
  return result.rows.length > 0;
}

/** Email the receipt (with PDF) to the donor and a notice to the organisation. */
export async function sendReceipt(donation: Donation): Promise<void> {
  const payload = await getPayload();
  const settings = await getSettings();
  const data = toReceiptData(donation, settings, env.NEXT_PUBLIC_SITE_URL);
  const [html, adminHtml, pdf] = await Promise.all([
    render(<DonationReceipt data={data} />),
    render(<AdminNotice data={data} anonymous={Boolean(donation.anonymous)} />),
    renderReceiptPdf(data),
  ]);

  await payload.sendEmail({
    to: donation.email,
    subject: `Thank you for your donation to ${settings.orgName}`,
    html,
    attachments: [{ filename: `receipt-${donation.reference}.pdf`, content: pdf, contentType: "application/pdf" }],
  });
  await payload
    .sendEmail({ to: settings.email, subject: `New donation: ${data.total} from ${data.donorName}`, html: adminHtml })
    .catch((err: unknown) => payload.logger.error({ msg: "Admin donation notice failed", err }));
}

/** Send the receipt unless it has already been sent. Returns true if this call sent it. */
export async function sendReceiptOnce(donation: Donation): Promise<boolean> {
  if (!(await claimReceipt(donation.id, true))) return false;
  try {
    await sendReceipt(donation);
    return true;
  } catch (err) {
    // Release the claim so the re-verify job or "Resend receipt" can try again.
    await claimReceipt(donation.id, false);
    (await getPayload()).logger.error({ msg: `Receipt email failed for ${donation.reference}`, err });
    return false;
  }
}
