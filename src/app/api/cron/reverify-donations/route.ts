import { timingSafeEqual } from "node:crypto";
import { getServerEnv } from "@/env";
import { jsonError } from "@/lib/http";
import { reverifyPendingDonations } from "@/lib/services/donations";

function isAuthorized(request: Request): boolean {
  const secret = getServerEnv().CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(header);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** GET /api/cron/reverify-donations: daily job (06:00 UTC) (Vercel Cron sends `Authorization: Bearer $CRON_SECRET`). */
export async function GET(request: Request) {
  if (!isAuthorized(request)) return jsonError("Unauthorized", 401);
  return Response.json({ ok: true, ...(await reverifyPendingDonations()) });
}
