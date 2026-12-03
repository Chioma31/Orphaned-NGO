import { NextResponse } from "next/server";
import { confirmDonation } from "@/lib/services/donations";

/**
 * GET /api/donations/verify?reference=…
 * Where Stripe and PayPal send the donor after paying. The server
 * verifies with the gateway (PayPal: captures the payment), then redirects to the
 * thank-you or failed page.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference");
  if (!reference) return NextResponse.redirect(new URL("/donate", url));

  const donation = await confirmDonation(reference).catch((error: unknown) => {
    console.error(`Verify failed for ${reference}`, error);
    return null;
  });
  // Pending (e.g. a bank transfer still clearing) also goes to the thank-you page, which explains it.
  const page = donation && donation.status !== "failed" ? "thank-you" : "failed";
  return NextResponse.redirect(new URL(`/donate/${page}?ref=${encodeURIComponent(reference)}`, url));
}
