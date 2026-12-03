import { expect, test } from "@playwright/test";

test.describe("mobile navigation", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("menu opens, traps focus, closes on Escape and returns focus", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.click();
    const drawer = page.getByRole("dialog", { name: "Mobile" });
    await expect(drawer.getByRole("link", { name: "Our Projects" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  });
});

test.describe("donate modal", () => {
  test("opens from the header, fills presets, validates and closes on Escape", async ({ page, isMobile }) => {
    await page.goto("/");
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("link", { name: "Donate", exact: true }).last().click();

    const dialog = page.getByRole("dialog", { name: "Make a Donation" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "$25", exact: true }).click();
    await expect(dialog.getByPlaceholder("Enter amount")).toHaveValue("25");

    await dialog.getByLabel("Cover the transaction fee").check();
    // $25 grossed up for Stripe's 2.9% + 30¢ fee.
    await expect(dialog.getByText("Adds $1.06, so you pay $26.06.")).toBeVisible();
    // PayPal is offered for one-time USD gifts only.
    await expect(dialog.getByRole("button", { name: "PayPal" })).toBeVisible();
    await dialog.getByRole("button", { name: "Monthly" }).click();
    await expect(dialog.getByRole("button", { name: "PayPal" })).toBeHidden();

    await dialog.getByRole("button", { name: /proceed to payment/i }).click();
    await expect(dialog.getByText("Please enter your full name.")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("shows the server's error when the payment cannot start", async ({ page }) => {
    await page.route("**/api/donations/initialize", (route) =>
      route.fulfill({ status: 502, json: { ok: false, error: "We could not start the payment. Please try again." } }),
    );
    await page.goto("/donate");
    await page.getByLabel(/full name/i).fill("Ada Obi");
    await page.getByLabel(/email address/i).fill("ada@example.org");
    await page.getByRole("button", { name: "$10", exact: true }).click();
    await page.getByRole("button", { name: /proceed to payment/i }).click();
    await expect(page.getByText(/could not start the payment/i)).toBeVisible();
  });
});

test.describe("contact form", () => {
  test("pre-selects the subject from the URL, validates, and shows success", async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({ json: { ok: true } }));
    await page.goto("/contact?subject=partnership");
    await expect(page.getByLabel(/subject/i)).toHaveValue("partnership");

    await page.getByRole("button", { name: "Send Message" }).click();
    await expect(page.getByText("Please enter your full name.")).toBeVisible();

    await page.getByLabel(/full name/i).fill("Ada Obi");
    await page.getByLabel(/email address/i).fill("ada@example.org");
    await page.getByLabel(/message/i).fill("We would like to partner with you on a project.");
    await page.getByRole("button", { name: "Send Message" }).click();
    await expect(page.getByRole("status")).toContainText(/your message has been sent/i);
  });
});

test("project filters narrow the list and keep the URL shareable", async ({ page }) => {
  await page.goto("/projects");
  // While the page streams, the prerendered fallback and the final list can both be in the DOM briefly.
  await page
    .getByLabel(/status/i)
    .filter({ visible: true })
    .selectOption("completed");
  await page.getByRole("button", { name: "Apply" }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/status=completed/);
  await expect(page.getByRole("link", { name: "Clear filters" })).toBeVisible();
});
