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
test("old Pages links forward to the correct production site", async ({
  page,
}) => {
  await page.route("https://*.hrabovskyjan.cz/**", (route) =>
    route.fulfill({ body: "destination" }),
  );
  for (const [path, destination] of [
    [
      "/legacy/?utm_source=github#playground",
      "https://a2ui-demo.hrabovskyjan.cz/?utm_source=github",
    ],
    ["/legacy/#video", "https://a2ui.hrabovskyjan.cz/#video"],
    [
      "/legacy/core.html#install",
      "https://a2ui.hrabovskyjan.cz/core.html#install",
    ],
    ["/legacy/", "https://a2ui.hrabovskyjan.cz/"],
  ]) {
    await page.goto(path, { waitUntil: "commit" });
    await expect(page).toHaveURL(destination);
  }
});
