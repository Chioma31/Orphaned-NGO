import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests against a production build: run `pnpm build` first, then
 * `pnpm test:e2e`. Locally this uses the installed Google Chrome; CI runs
 * `playwright install chromium` and uses the bundled browser.
 *
 * Without real keys the server gets placeholder Stripe and PayPal test keys,
 * so the donate form is enabled; tests intercept the calls that would reach
 * them. The real payment test (donation.spec.ts) needs a real Stripe test key.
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
    env: {
      STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY ?? "sk_test_e2e_placeholder",
      PAYPAL_CLIENT_ID: process.env.PAYPAL_CLIENT_ID ?? "e2e_placeholder",
      PAYPAL_CLIENT_SECRET: process.env.PAYPAL_CLIENT_SECRET ?? "e2e_placeholder",
    },
  },
});
