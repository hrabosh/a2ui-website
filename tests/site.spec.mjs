import { test, expect } from "@playwright/test";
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
test("AI generation, refinement, errors and restoring a saved layout", async ({
  page,
}) => {
  const requests = [];
  const plan = {
    group: "location",
    city: "Brno",
    sort: "highest",
    measure: "amount",
    view: "chart",
  };
  await page.route("**/api/plan", async (route) => {
    const req = route.request();
    requests.push([req.postDataJSON(), req.headers().authorization]);
    if (requests.length === 1) return route.fulfill({ json: { plan } });
    if (requests.length === 2)
      return route.fulfill({ json: { plan: { ...plan, view: "board" } } });
    if (requests.length === 3)
      return route.fulfill({ json: { plan: { ...plan, code: "invalid" } } });
    return route.fulfill({ status: 429, json: {} });
  });
  await page.goto("/");
  const button = (name) => page.getByRole("button", { name, exact: true });
  await expect(page.getByText("1–5 of 243")).toBeVisible();
  await button("Inspections 360").click();
  await expect(page.getByText("1–5 of 360")).toBeVisible();
  await button("Count by city").click();
  expect(requests).toHaveLength(0);
  await button("Generate").click();
  await expect(page.getByText("1–5 of 88")).toBeVisible();
  expect(requests[0]).toEqual([
    { dataset: "inspections", prompt: "Count by city" },
    undefined,
  ]);
  await button("Save layout").click();
  const input = page.getByLabel("Describe your dashboard");
  await input.fill("Change to a board");
  await button("Update view").click();
  await expect(page.locator(".runtime .databoard")).toBeVisible();
  expect(requests[1][0].previous).toEqual(plan);
  await button("A2UI JSON").click();
  await expect(page.locator("pre.json")).toContainText("DataBoard");
  await input.fill("Change to a table");
  await button("Update view").click();
  await expect(page.getByText(/Generation failed/)).toBeVisible();
  await button("Update view").click();
  await expect(page.getByText(/limit reached/)).toBeVisible();
  await page.reload();
  await page.getByText("Saved (1/8)").click();
  await page.getByRole("button", { name: /Inspections · chart/ }).click();
  await expect(page.getByText("1–5 of 88")).toBeVisible();
  await button("Reset").click();
  await expect(page.getByText("1–5 of 360")).toBeVisible();
  expect(requests.length).toBe(4);
});
