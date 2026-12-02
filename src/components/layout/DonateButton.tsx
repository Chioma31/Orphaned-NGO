import { en } from "@/content/en";
import { Button, type ButtonSize } from "@/components/ui/Button";

/**
 * DONATE call to action.
 *
 * Phase 1: links to /donate. Phase 4 turns this into a client button that
 * opens the donate modal (`useDonateModal.open({ causeId })`), keeping
 * /donate as the no-JS fallback.
 */
export function DonateButton({
  label = en.donate.button,
  size = "md",
  fullWidth = false,
  className,
}: {
  label?: string;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <Button href="/donate" size={size} fullWidth={fullWidth} className={className}>
      {label}
    </Button>
  );
}
