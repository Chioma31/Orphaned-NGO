import { readPost } from "@/lib/http";
import { submitContactMessage } from "@/lib/services/contact";
import { contactSchema } from "@/lib/validation/contact";

/** POST /api/contact: store the message and notify the organisation. */
export async function POST(request: Request) {
  const result = await readPost(request, contactSchema, { key: "contact" });
  if ("error" in result) return result.error;
  // Honeypot filled: answer the same way so bots learn nothing.
  if (!result.data.website) await submitContactMessage(result.data);
  return Response.json({ ok: true });
}
