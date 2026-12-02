import { expect, test } from "@playwright/test";

/**
 * Full donation in Paystack TEST mode (spec §9 phase 5). Needs a real test
 * key: PAYSTACK_SECRET_KEY=sk_test_… in the environment. Skipped otherwise.
 *
 * Paystack's checkout runs in an iframe on checkout.paystack.com; the selectors
 * inside it are Paystack's and may change. Test card: 4084 0840 8408 4081,
 * any future expiry, CVV 408.
 */
const key = process.env.PAYSTACK_SECRET_KEY ?? "";
test.skip(!/^sk_test_(?!e2e_placeholder)/.test(key), "Set a real PAYSTACK_SECRET_KEY (sk_test_…) to run");

test("donor pays with the test card and lands on the thank-you page", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/donate");
  await page.getByLabel(/full name/i).fill("E2E Test Donor");
  await page.getByLabel(/email address/i).fill("e2e-donor@example.org");
  await page.getByRole("button", { name: "₦1,000" }).click();
  await page.getByRole("button", { name: /proceed to payment/i }).click();

  const checkout = page.frameLocator('iframe[src*="paystack"]');
  await checkout
    .getByText(/pay with card/i)
    .first()
    .click()
    .catch(() => undefined);
  await checkout.getByPlaceholder(/0000 0000 0000 0000/).fill("4084084084084081");
  await checkout.getByPlaceholder(/MM \/ YY/i).fill("12/30");
  await checkout.getByPlaceholder(/123/).fill("408");
  await checkout.getByRole("button", { name: /^pay/i }).click();

  await page.waitForURL(/\/donate\/thank-you/, { timeout: 90_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/donation was received/i);
  await expect(page.getByText(/₦1,0\d\d/)).toBeVisible();
});
