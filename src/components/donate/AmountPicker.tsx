"use client";

import { useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { ariaFor, inputClass, labelClass } from "@/components/forms/fields";
import { en } from "@/content/en";
import { formatMoney, toMinor, type Currency } from "@/lib/payments/money";
import { cn } from "@/lib/utils";

const SYMBOL: Record<Currency, string> = { NGN: "₦", USD: "$" };

const chipClass = (active: boolean) =>
  cn(
    "min-h-11 rounded-full border px-4 text-sm font-semibold transition",
    active ? "border-primary-dark bg-primary-dark text-white" : "border-border text-slate hover:border-primary-dark",
  );

/** Preset amount chips plus "Other", which shows a box for any amount. */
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
  // Start on "Other" when a pre-filled amount is not one of the presets.
  const [custom, setCustom] = useState(presets.length === 0 || (value !== undefined && !presets.includes(value)));
  const showInput = custom || presets.length === 0;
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
              onClick={() => {
                setCustom(false);
                onPick(preset);
              }}
              className={chipClass(!custom && value === preset)}
            >
              {formatMoney(toMinor(preset), currency)}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={custom}
            aria-controls={id}
            onClick={() => {
              setCustom(true);
              onPick(NaN);
            }}
            className={chipClass(custom)}
          >
            {en.donate.other}
          </button>
        </div>
      ) : null}
      {showInput ? (
        <>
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
            autoFocus={custom && presets.length > 0}
            className={inputClass}
            {...inputProps}
          />
        </>
      ) : null}
      <p id={error ? `${id}-error` : undefined} className={cn("mt-1.5 text-xs", error ? "text-red-700" : "text-muted")}>
        {error ?? en.donate.minimum(formatMoney(toMinor(minimum), currency))}
      </p>
    </fieldset>
  );
}
