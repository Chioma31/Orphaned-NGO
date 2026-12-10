import "server-only";
import type { DonateConfig } from "@/components/donate/types";
import { USD_PRESETS } from "@/content/options";
import { getServerEnv } from "@/env";
import { getDonationCauses, getSettings } from "./data";
import { enabledGateways } from "./payments";

export async function getDonateConfig(): Promise<DonateConfig> {
  const [settings, causes] = await Promise.all([getSettings(), getDonationCauses()]);
  const env = getServerEnv();
  return {
    methods: enabledGateways(),
    testMode: env.PAYMENTS_MODE === "test",
    causes: causes.map(({ id, title }) => ({ id, title })),
    presets: settings.donations?.presetAmounts?.map((preset) => preset.amount) ?? [],
    usdPresets: USD_PRESETS,
    minAmount: settings.donations?.minAmount ?? 100,
    usdEnabled: Boolean(settings.donations?.usdEnabled),
  };
}
