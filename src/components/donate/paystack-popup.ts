/**
 * Open the Paystack checkout popup for a transaction the server already
 * created. Every outcome leaves this page: success goes to the server's
 * verify route (which decides thank-you or failed), cancel goes to the failed
 * page, and if the popup cannot load we fall back to Paystack's hosted page.
 */
export async function openPaystackPopup({
  accessCode,
  authorizationUrl,
  reference,
}: {
  accessCode: string;
  authorizationUrl: string;
  reference: string;
}): Promise<void> {
  const go = (url: string) => window.location.assign(url);
  try {
    const { default: PaystackPop } = await import("@paystack/inline-js");
    new PaystackPop().resumeTransaction(accessCode, {
      onSuccess: (tx) => go(`/api/donations/verify?reference=${encodeURIComponent(tx.reference)}`),
      onCancel: () => go(`/donate/failed?ref=${encodeURIComponent(reference)}&cancelled=1`),
      onError: () => go(authorizationUrl),
    });
  } catch {
    go(authorizationUrl);
  }
}
