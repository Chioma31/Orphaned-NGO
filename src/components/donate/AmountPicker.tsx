"use client";

import type { UseFormRegisterReturn } from "react-hook-form";
import { ariaFor, inputClass, labelClass } from "@/components/forms/fields";
import { en } from "@/content/en";
import { formatMoney, toMinor, type Currency } from "@/lib/payments/money";
import { cn } from "@/lib/utils";

const SYMBOL: Record<Currency, string> = { NGN: "₦", USD: "$" };

/** Preset amount chips plus a number input, kept in sync. */
export function AmountPicker({
  currency,
  presets,
  minimum,
  value,
  error,
  onPick,
  inputProps,
}: {
  currency: Currency;
  presets: number[];
  minimum: number;
  value: number | undefined;
  error?: string;
  onPick: (amount: number) => void;
  inputProps: UseFormRegisterReturn;
}) {
  const id = "donate-amount";
  return (
    <fieldset>
      <legend className={labelClass}>
        {en.donate.amount} ({SYMBOL[currency]})
      </legend>
      {presets.length > 0 ? (
        <div className="mb-3 flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              aria-pressed={value === preset}
              onClick={() => onPick(preset)}
              className={cn(
                "min-h-11 rounded-full border px-4 text-sm font-semibold transition",
                value === preset
                  ? "border-primary-dark bg-primary-dark text-white"
                  : "border-border text-slate hover:border-primary-dark",
              )}
            >
              {formatMoney(toMinor(preset), currency)}
            </button>
          ))}
        </div>
      ) : null}
      <label htmlFor={id} className="sr-only">
        {en.donate.amountPlaceholder}
      </label>
      <input
        {...ariaFor(id, error)}
        type="number"
        inputMode="decimal"
        min={minimum}
        step="any"
        placeholder={en.donate.amountPlaceholder}
        className={inputClass}
        {...inputProps}
      />
      <p id={error ? `${id}-error` : undefined} className={cn("mt-1.5 text-xs", error ? "text-red-700" : "text-muted")}>
        {error ?? en.donate.minimum(formatMoney(toMinor(minimum), currency))}
      </p>
    </fieldset>
  );
}
