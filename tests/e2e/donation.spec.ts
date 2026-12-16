import { expect, test } from "@playwright/test";

/**
 * Full donation in Stripe TEST mode. Needs a real test key:
 * STRIPE_SECRET_KEY=sk_test_… in the environment. Skipped otherwise.
 *
 * Stripe Checkout is Stripe's own page; its selectors may change.
 * Test card: 4242 4242 4242 4242, any future expiry, any CVC.
 */
// Stripe is switched off (Paystack takes payments), so this Stripe flow is skipped.
const key = process.env.STRIPE_SECRET_KEY ?? "";
test.skip(true || !/^sk_test_(?!e2e_placeholder)/.test(key), "Stripe is switched off");

test("donor pays with the test card and lands on the thank-you page", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/donate");
  await page.getByLabel(/full name/i).fill("E2E Test Donor");
  await page.getByLabel(/email address/i).fill("e2e-donor@example.org");
  await page.getByRole("button", { name: "$10", exact: true }).click();
  await page.getByRole("button", { name: /proceed to payment/i }).click();

  await page.waitForURL(/checkout\.stripe\.com/, { timeout: 30_000 });
  await page.getByPlaceholder("1234 1234 1234 1234").fill("4242424242424242");
  await page.getByPlaceholder("MM / YY").fill("12 / 34");
  await page.getByPlaceholder("CVC").fill("123");
  await page.getByLabel(/cardholder name|name on card/i).fill("E2E Test Donor");
  await page.getByTestId("hosted-payment-submit-button").click();

  await page.waitForURL(/\/donate\/thank-you/, { timeout: 90_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/donation was received/i);
  await expect(page.getByText("$10")).toBeVisible();
});
