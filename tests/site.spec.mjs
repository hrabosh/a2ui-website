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
test("phone chat, reopening a turn and exploring without new requests", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 850 });
  let calls = 0;
  await page.route("**/api/plan", (route) => {
    calls++;
    return route.fulfill({
      json: {
        plan: {
          view: calls === 1 ? "chart" : "board",
          group: "category",
          city: "all",
          measure: "amount",
          sort: "highest",
        },
      },
    });
  });
  await page.goto("/#playground");
  const lab = page.locator(".lab");
  await expect(lab).not.toContainText(
    /requests per IP|external AI service|fictional data only/i,
  );
  const button = (name) => lab.getByRole("button", { name, exact: true });
  const request = page.getByLabel("Describe your dashboard");
  await request.fill("Compare sales");
  await request.press("Enter");
  await expect(lab.locator(".databars")).toBeVisible();
  await button("Chat").click();
  await request.fill("Now a board");
  await button("Update view").click();
  await expect(lab.locator(".databoard")).toBeVisible();
  await button("Chat").click();
  await lab.getByRole("button", { name: /View 1/ }).click();
  await lab.getByLabel("Group by", { exact: true }).selectOption("location");
  await lab.getByLabel("Measure", { exact: true }).selectOption("count");
  await expect(lab.locator(".databars h2")).toContainText("Count by city");
  await lab.getByRole("button", { name: /^table$/i }).click();
  await expect(lab.locator(".datagrid")).toBeVisible();
  await expect(lab.locator(".databars")).toHaveCount(0);
  await button("Chat").click();
  await button("New chat").click();
  await expect(lab.getByRole("log")).not.toContainText("Compare sales");
  expect(calls).toBe(2);
});
