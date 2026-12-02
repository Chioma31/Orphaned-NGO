import "server-only";
import type { DonateConfig } from "@/components/donate/types";
import { getServerEnv } from "@/env";
import { getDonationCauses, getSettings } from "./data";

export async function getDonateConfig(): Promise<DonateConfig> {
  const [settings, causes] = await Promise.all([getSettings(), getDonationCauses()]);
  const env = getServerEnv();
  return {
    enabled: Boolean(env.PAYSTACK_SECRET_KEY),
    testMode: env.PAYMENTS_MODE === "test",
    causes: causes.map(({ id, title }) => ({ id, title })),
    presets: settings.donations?.presetAmounts?.map((preset) => preset.amount) ?? [],
    usdPresets: settings.donations?.usdPresetAmounts?.map((preset) => preset.amount) ?? [],
    minAmount: settings.donations?.minAmount ?? 100,
    usdEnabled: Boolean(settings.donations?.usdEnabled),
  };
}
