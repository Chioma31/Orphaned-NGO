import "server-only";
import { contactSubjectLabels } from "@/content/en";
import { getSettings } from "../data";
import { getPayload } from "../payload";
import type { ContactInput } from "../validation/contact";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/**
 * Store a contact message and notify the organisation by email.
 * (Until Phase 4 adds an email provider, Payload prints emails to the server console.)
 */
export async function submitContactMessage(input: ContactInput): Promise<void> {
  const payload = await getPayload();
  await payload.create({
    collection: "contact-messages",
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone || undefined,
      subject: input.subject,
      message: input.message,
    },
    overrideAccess: true,
  });

  const settings = await getSettings();
  const subject = contactSubjectLabels[input.subject];
  try {
    await payload.sendEmail({
      to: settings.email,
      replyTo: input.email,
      subject: `New message: ${subject} from ${input.name}`,
      html: `<p><strong>${escapeHtml(input.name)}</strong> (${escapeHtml(input.email)}${input.phone ? `, ${escapeHtml(input.phone)}` : ""}) sent a message about <strong>${escapeHtml(subject)}</strong>:</p><p>${escapeHtml(input.message).replace(/\n/g, "<br>")}</p><p>It is also saved in the admin under Inbox → Contact messages.</p>`,
    });
  } catch (error) {
    // The message is already saved; a failed notification must not fail the request.
    payload.logger.error({ msg: "Contact notification email failed", err: error });
  }
}
