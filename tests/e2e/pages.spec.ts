import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/about",
  "/programs",
  "/projects",
  "/projects/safe-spaces-for-survivors",
  "/blog",
  "/blog/how-amina-went-back-to-school",
  "/contact",
  "/donate",
  "/privacy",
  "/terms",
];

// The demo documentaries use fake YouTube IDs, so their thumbnails 404 (the player shows a fallback).
const ignoredConsole = (text: string) => text.includes("Failed to load resource");

for (const path of PAGES) {
  test(`${path} loads, has one h1 and no serious accessibility issues`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !ignoredConsole(msg.text())) errors.push(msg.text());
    });

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(serious).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("unknown URLs get the branded 404 page", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/page not found/i);
  await expect(page.getByRole("link", { name: /back to home/i })).toBeVisible();
});

test("security headers are set", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("sitemap and robots are published", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/projects/safe-spaces-for-survivors");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
});
