"use client";

import { useDocumentInfo } from "@payloadcms/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/fetch";

const ACTIONS = [
  { action: "reverify", label: "Re-verify with gateway", done: "Status checked with the payment gateway." },
  { action: "resend-receipt", label: "Resend receipt", done: "Receipt sent again." },
] as const;

/** Sidebar buttons on a donation's page in the admin. */
export function DonationActions() {
  const { id } = useDocumentInfo();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!id) return null;

  async function run(action: (typeof ACTIONS)[number]) {
    setBusy(true);
    const result = await postJson(`/api/admin/donations/${id}/${action.action}`, {});
    setMessage(result.ok ? action.done : (result.error ?? "Something went wrong."));
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="donation-actions">
      {ACTIONS.map((action) => (
        <button
          key={action.action}
          type="button"
          className="btn btn--style-secondary btn--size-small"
          disabled={busy}
          onClick={() => run(action)}
        >
          {action.label}
        </button>
      ))}
      {message ? <p role="status">{message}</p> : null}
    </div>
  );
}
