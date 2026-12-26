import { test, expect } from "@playwright/test";
test("build, inspect, reset", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto("/");
  await expect(page.getByText("1–5 of 243")).toBeVisible();
  await page.getByRole("button", { name: "Brno orders" }).click();
  await expect(page.getByText("1–5 of 69")).toBeVisible();
  await page.getByRole("button", { name: "Status board" }).click();
  await page.getByRole("button", { name: "A2UI JSON" }).click();
  await expect(page.locator("pre.json")).toContainText("DataBoard");
  await page.getByRole("button", { name: "Preview" }).click();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByText("1–5 of 243")).toBeVisible();
  expect(errors).toEqual([]);
});
test("mobile navigation and catalog", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  for (const file of ["", "quickstart.html", "components.html"]) {
    await page.goto("/" + file);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      file,
    ).toBeLessThanOrEqual(390);
  }
  const links = page.locator("aside a");
  await expect(links).toHaveCount(21);
  for (const name of await links.allTextContents()) {
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.locator(".sample>h2")).toHaveText(name);
    if (name.startsWith("Data"))
      await expect(
        page.locator(`[data-kind="${name}"] .content`),
      ).not.toBeEmpty();
    await expect(page.locator("pre.json")).toContainText(name);
  }
});
