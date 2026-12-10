import { en } from "@/content/en";
import { formatMoney, type Currency } from "@/lib/payments/money";
import { cn } from "@/lib/utils";

/** "$1,200 raised of $5,000" bar. Amounts in minor units (cents/kobo). */
export function GoalBar({
  raised,
  goal,
  currency,
  className,
  trackClass = "bg-soft",
}: {
  raised: number;
  goal: number;
  currency: Currency;
  className?: string;
  trackClass?: string;
}) {
  const percent = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
  const label = en.donate.raised(formatMoney(raised, currency), formatMoney(goal, currency));
  return (
    <div className={className}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={label}
        className={cn("h-2.5 overflow-hidden rounded-full", trackClass)}
      >
        <div className="h-full rounded-full bg-primary-dark" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-1.5 flex justify-between gap-2 text-xs font-semibold text-slate">
        <span>{label}</span>
        <span className="text-primary-dark">{percent}%</span>
      </p>
    </div>
  );
}
