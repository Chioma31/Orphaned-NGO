"use client";

import { X } from "lucide-react";
import dynamic from "next/dynamic";
import { useDialog } from "@/components/ui/useDialog";
import { en } from "@/content/en";
import type { DonateConfig } from "./types";
import { useDonateModal } from "./useDonateModal";

// Loaded on first open, so the form libraries are not part of every page.
const DonateForm = dynamic(() => import("./DonateForm").then((m) => m.DonateForm));

/** The donate dialog, rendered once in the site layout and opened by any DonateButton. */
export function DonateModal({ config }: { config: DonateConfig }) {
  const { isOpen, prefill, close } = useDonateModal();
  const panelRef = useDialog(isOpen, close);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
      <div aria-hidden="true" onClick={close} className="fixed inset-0 bg-navy/60 backdrop-blur-sm" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={en.donate.title}
        className="relative my-8 w-full max-w-md animate-fade-in rounded-[2rem] bg-white p-6 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={close}
          aria-label={en.donate.close}
          className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-white/90 text-muted shadow-sm hover:bg-white hover:text-ink"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
        {/* Keyed so each opening starts from a fresh form with the new prefill. */}
        <DonateForm key={JSON.stringify(prefill)} config={config} prefill={prefill} />
      </div>
    </div>
  );
}
