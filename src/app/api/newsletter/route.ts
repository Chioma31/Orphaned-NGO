import { readPost } from "@/lib/http";
import { requestSubscription } from "@/lib/services/newsletter";
import { newsletterSchema } from "@/lib/validation/newsletter";

/** POST /api/newsletter: start a double opt-in subscription. */
export async function POST(request: Request) {
  const result = await readPost(request, newsletterSchema, { key: "newsletter" });
  if ("error" in result) return result.error;
  if (!result.data.website) await requestSubscription(result.data.email);
  return Response.json({ ok: true });
}
