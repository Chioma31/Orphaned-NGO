"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/** Sends `donation_completed` once per donation (amount and currency only, no personal data). */
export function TrackDonation({
  reference,
  amount,
  currency,
}: {
  reference: string;
  amount: number;
  currency: string;
}) {
  useEffect(() => {
    const key = `tracked:${reference}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
    trackEvent("donation_completed", { amount, currency });
  }, [reference, amount, currency]);
  return null;
}
