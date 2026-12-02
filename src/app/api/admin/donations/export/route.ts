import { getFinanceUser } from "@/lib/admin-auth";
import { toCsv } from "@/lib/csv";
import { jsonError } from "@/lib/http";
import { toMajor } from "@/lib/payments/money";
import { getPayload } from "@/lib/payload";

/** GET /api/admin/donations/export: every donation as CSV (finance and super admins only). */
export async function GET(request: Request) {
  if (!(await getFinanceUser(request))) return jsonError("Forbidden", 403);

  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "donations",
    sort: "-createdAt",
    pagination: false,
    depth: 1,
    overrideAccess: true,
  });

  const csv = toCsv(
    [
      "Reference",
      "Date",
      "Status",
      "Name",
      "Email",
      "Phone",
      "Amount",
      "Fee",
      "Currency",
      "Type",
      "Cause",
      "Anonymous",
      "Channel",
      "Paid at",
    ],
    docs.map((d) => [
      d.reference,
      d.createdAt,
      d.status,
      d.donorName,
      d.email,
      d.phone,
      toMajor(d.amount),
      toMajor(d.fee ?? 0),
      d.currency,
      d.type,
      typeof d.cause === "object" && d.cause ? d.cause.title : "Where needed most",
      d.anonymous ? "yes" : "no",
      d.payment?.channel,
      d.payment?.paidAt,
    ]),
  );

  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="donations-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
