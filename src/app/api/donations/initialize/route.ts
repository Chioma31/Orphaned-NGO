import { getSettings } from "@/lib/data";
import { jsonError, readPost } from "@/lib/http";
import { DonationError, startDonation } from "@/lib/services/donations";
import { donationSchema } from "@/lib/validation/donation";

/** POST /api/donations/initialize: record a pending donation and open a Stripe/PayPal checkout. */
export async function POST(request: Request) {
  const settings = await getSettings();
  const result = await readPost(request, donationSchema(settings.donations?.minAmount ?? 100), {
    key: "donate",
    max: 10,
  });
  if ("error" in result) return result.error;

  try {
    return Response.json({ ok: true, ...(await startDonation(result.data)) });
  } catch (error) {
    if (error instanceof DonationError) return jsonError(error.message, error.status);
    console.error("Donation initialize failed", error);
    return jsonError("We could not start the payment. Please try again.", 502);
  }
}
