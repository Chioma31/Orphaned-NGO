import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests against a production build: run `pnpm build` first, then
 * `pnpm test:e2e`. Locally this uses the installed Google Chrome; CI runs
 * `playwright install chromium` and uses the bundled browser.
 *
 * Without a real PAYSTACK_SECRET_KEY the server gets a placeholder test key,
 * so the donate form is enabled; tests intercept the calls that would reach
 * Paystack. The real payment test (donation.spec.ts) needs a real test key.
 */
const channel = process.env.CI ? undefined : "chrome";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel } },
  ],
  webServer: {
    // Built here with the same env, because payment settings are read when pages are prerendered.
    command: "pnpm build && pnpm start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    env: { PAYSTACK_SECRET_KEY: process.env.PAYSTACK_SECRET_KEY ?? "sk_test_e2e_placeholder" },
  },
});
