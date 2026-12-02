import "server-only";
import { randomBytes } from "node:crypto";
import { env } from "@/env";
import { getSettings } from "../data";
import { getPayload } from "../payload";

/**
 * Double opt-in: store the address unconfirmed with a random token and email
 * a confirmation link. Re-subscribing an unconfirmed address re-sends the link;
 * an already-confirmed address is left alone (and the response is the same, so
 * the form never reveals who is subscribed).
 */
export async function requestSubscription(email: string): Promise<void> {
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "subscribers",
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
    showHiddenFields: true,
  });
  const existing = docs[0];
  if (existing?.confirmedAt) return;

  const token = randomBytes(24).toString("base64url");
  if (existing) {
    await payload.update({ collection: "subscribers", id: existing.id, data: { token }, overrideAccess: true });
  } else {
    await payload.create({ collection: "subscribers", data: { email, token }, overrideAccess: true });
  }

  const settings = await getSettings();
  const link = `${env.NEXT_PUBLIC_SITE_URL}/api/newsletter/confirm?token=${token}`;
  if (env.NODE_ENV !== "production") {
    // No email provider in development until Phase 4: print the link so the flow can be tested.
    payload.logger.info(`Newsletter confirmation link for ${email}: ${link}`);
  }
  await payload.sendEmail({
    to: email,
    subject: `Confirm your subscription to ${settings.orgName}`,
    html: `<p>Thank you for subscribing to updates from ${settings.orgName}.</p><p><a href="${link}">Confirm my subscription</a></p><p>If you did not ask for this, ignore this email.</p>`,
  });
}

/** Returns true when the token matched an unconfirmed subscriber. */
export async function confirmSubscription(token: string): Promise<boolean> {
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "subscribers",
    where: { token: { equals: token } },
    limit: 1,
    overrideAccess: true,
  });
  const subscriber = docs[0];
  if (!subscriber) return false;
  await payload.update({
    collection: "subscribers",
    id: subscriber.id,
    data: { confirmedAt: new Date().toISOString(), token: null },
    overrideAccess: true,
  });
  return true;
}
