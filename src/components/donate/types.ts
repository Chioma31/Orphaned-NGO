import type { GatewayName } from "@/lib/payments/gateway";
import type { Currency } from "@/lib/payments/money";

/** What the donate form needs from the server (settings, causes, mode). */
export interface DonateConfig {
  /** Payment methods whose keys are set; empty means donations are off. */
  methods: { name: GatewayName; supportsMonthly: boolean; currencies: Currency[] }[];
  testMode: boolean;
  causes: { id: number; title: string }[];
  /** Preset amounts in naira. */
  presets: number[];
  /** Preset amounts in dollars. */
  usdPresets: number[];
  /** Minimum NGN donation in naira. */
  minAmount: number;
  usdEnabled: boolean;
}

/** Values to pre-fill, e.g. a project's cause or a "Try again" after a failed payment. */
export interface DonatePrefill {
  causeId?: number | null;
  /** Give to a fundraiser; the form shows its photo and title instead of the cause list. */
  fundraiser?: { id: number; title: string; imageUrl?: string | null } | null;
  amount?: number;
  currency?: Currency;
  type?: "one_time" | "monthly";
}
