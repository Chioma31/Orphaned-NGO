"use client";

import type { MouseEvent } from "react";
import type { DonatePrefill } from "@/components/donate/types";
import { useDonateModal } from "@/components/donate/useDonateModal";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { en } from "@/content/en";

/**
 * Opens the donate modal. It is still a real link to /donate, so it works
 * before JavaScript loads and can be opened in a new tab.
 */
export function DonateButton({
  label = en.donate.button,
  prefill,
  variant,
  size = "md",
  fullWidth = false,
  className,
}: {
  label?: string;
  prefill?: DonatePrefill;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}) {
  const open = useDonateModal((state) => state.open);
  const href = prefill?.causeId ? `/donate?cause=${prefill.causeId}` : "/donate";

  function onClick(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return; // let "open in new tab" work
    event.preventDefault();
    open(prefill);
  }

  return (
    <Button href={href} onClick={onClick} variant={variant} size={size} fullWidth={fullWidth} className={className}>
      {label}
    </Button>
  );
}
