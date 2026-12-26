import { test, expect } from "@playwright/test";
test("build, inspect, reset", async ({ page }) => {
  await page.route("**/api/plan", (route) =>
    route.fulfill({ json: { available: false } }),
  );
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
  await expect(page.getByLabel("Use OpenAI")).toHaveCount(0);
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
test("AI requires opt-in, sends only a prompt and rejects invalid responses", async ({
  page,
}) => {
  const calls = [];
  await page.route("**/api/plan", async (route) => {
    const req = route.request();
    if (req.method() === "GET")
      return route.fulfill({ json: { available: true } });
    calls.push({
      payload: req.postDataJSON(),
      auth: req.headers().authorization,
    });
    const plan = {
      city: "Brno",
      sort: "highest",
      measure: "count",
      view: "table",
      group: "status",
    };
    if (calls.length === 1) return route.fulfill({ json: { plan } });
    if (calls.length === 2)
      return route.fulfill({ json: { plan: { ...plan, html: "<script>" } } });
    return route.fulfill({ status: 429, json: {} });
  });
  await page.goto("/");
  await expect(page.getByText("1–5 of 243")).toBeVisible();
  await page.getByRole("button", { name: "Build view" }).click();
  expect(calls).toHaveLength(0);
  await page.getByLabel("Use OpenAI").check();
  const send = page.getByRole("button", { name: "Ask OpenAI" });
  await send.click();
  await expect(page.getByText("1–5 of 69")).toBeVisible();
  expect(calls).toEqual([
    { payload: { prompt: "Show revenue by category" }, auth: undefined },
  ]);
  await send.click();
  await expect(page.getByText(/AI is unavailable/)).toBeVisible();
  await send.click();
  await expect(page.getByText(/Demo limit reached/)).toBeVisible();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByLabel("Use OpenAI")).not.toBeChecked();
});
