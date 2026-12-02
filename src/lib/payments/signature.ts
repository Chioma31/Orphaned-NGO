import { createHmac, timingSafeEqual } from "node:crypto";

/** Paystack webhook check: HMAC-SHA512 of the raw body with the secret key, compared in constant time. */
export function isValidSignature(rawBody: string, signature: string | null, secretKey: string): boolean {
  if (!signature) return false;
  const expected = Buffer.from(createHmac("sha512", secretKey).update(rawBody).digest("hex"), "hex");
  const actual = Buffer.from(signature, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
