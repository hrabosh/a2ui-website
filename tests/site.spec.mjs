import { readFileSync } from "node:fs";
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

test("GA4 requires consent and only receives selected fields", async ({
  page,
}) => {
  const origin = "https://a2ui.hrabovskyjan.cz";
  let loads = 0;
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "www.googletagmanager.com") {
      loads++;
      return route.fulfill({ contentType: "application/javascript", body: "" });
    }
    if (url.origin !== origin) return route.abort();
    if (url.pathname === "/") {
      const html = readFileSync("dist/index.html", "utf8");
      return route.fulfill({
        contentType: "text/html",
        body: html.replace(
          /data-measurement="[^"]*"/,
          'data-measurement="G-TEST123456"',
        ),
      });
    }
    return route.fulfill({ path: "dist" + url.pathname });
  });
  await page.goto(origin + "/?utm_source=reddit&prompt=private#secret");
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await button("Decline");
  await page.reload();
  await expect(page.getByText("Cookie settings")).toBeVisible();
  expect(loads).toBe(0);
  await button("Cookie settings");
  await button("Allow");
  await expect.poll(() => loads).toBe(1);
  const config = await page.evaluate(
    () => window.dataLayer.find((args) => args[0] === "config")[2],
  );
  expect(config.page_location).toBe(origin + "/?utm_source=reddit");
  await page.evaluate(() => {
    document.dispatchEvent(new Event("a2ui:copy_install_command"));
    document.dispatchEvent(new Event("a2ui:private"));
  });
  expect(
    await page.evaluate(() =>
      window.dataLayer
        .filter((args) => args[0] === "event")
        .map((args) => args[1]),
    ),
  ).toEqual(["copy_install_command"]);
  await button("Cookie settings");
  await Promise.all([page.waitForEvent("load"), button("Decline")]);
  await expect(page.getByText("Cookie settings")).toBeVisible();
  await page.reload();
  expect(loads).toBe(1);
});
