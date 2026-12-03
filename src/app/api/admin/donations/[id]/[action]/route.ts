import { getFinanceUser } from "@/lib/admin-auth";
import { isSameOrigin, jsonError } from "@/lib/http";
import { getPayload } from "@/lib/payload";
import { confirmDonation } from "@/lib/services/donations";
import { sendReceipt } from "@/lib/services/receipts";

/**
 * POST /api/admin/donations/:id/reverify       ask the gateway again and update the record
 * POST /api/admin/donations/:id/resend-receipt email the receipt again
 * Used by the buttons on the donation page in the admin.
 */
export async function POST(request: Request, { params }: RouteContext<"/api/admin/donations/[id]/[action]">) {
  if (!isSameOrigin(request)) return jsonError("Forbidden", 403);
  if (!(await getFinanceUser(request))) return jsonError("Forbidden", 403);

  const { id, action } = await params;
  const payload = await getPayload();
  const donation = await payload.findByID({
    collection: "donations",
    id: Number(id),
    depth: 1,
    overrideAccess: true,
    disableErrors: true,
  });
  if (!donation) return jsonError("Donation not found", 404);

  if (action === "reverify") {
    const updated = await confirmDonation(donation.reference);
    return Response.json({ ok: true, status: updated?.status });
  }
  if (action === "resend-receipt") {
    if (donation.status !== "successful") return jsonError("Only successful donations have receipts.", 400);
    await sendReceipt(donation);
    await payload.update({
      collection: "donations",
      id: donation.id,
      data: { receiptSentAt: new Date().toISOString() },
      overrideAccess: true,
    });
    return Response.json({ ok: true });
  }
  return jsonError("Unknown action", 404);
}
