import { NextResponse } from "next/server";
import { confirmSubscription } from "@/lib/services/newsletter";

/** GET /api/newsletter/confirm?token=… — the link in the confirmation email. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const ok = token ? await confirmSubscription(token) : false;
  return NextResponse.redirect(new URL(`/blog?subscribed=${ok ? "1" : "0"}`, url));
}
