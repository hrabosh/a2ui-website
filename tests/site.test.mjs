import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { allowed, layout } from "../lib/plans.mjs";
import { datasets } from "../lib/orders.mjs";
test("strict plans and five sample datasets", () => {
  const p = {
    group: "category",
    city: "all",
    measure: "count",
    view: "board",
    sort: "name",
  };
  assert.equal(layout(p)[2][0], "DataBoard");
  assert.ok(!allowed({ ...p, html: "x" }));
  assert.throws(() => layout({ ...p, sort: "arbitrary" }));
  assert.equal(
    Object.values(datasets).reduce((n, d) => n + d.rows.length, 0),
    2283,
  );
});
test("all static pages link within the Pages project path", () => {
  const files = readdirSync("dist").filter((n) => n.endsWith(".html"));
  assert.equal(files.length, 10);
  for (const name of files) {
    const html = readFileSync("dist/" + name, "utf8");
    assert.match(html, /<h1[ >]/);
    for (const [, url] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
      if (/^https?:/.test(url)) continue;
      const path = new URL(url, "https://example.org/a2ui-website/" + name);
      assert.ok(path.pathname.startsWith("/a2ui-website/"), url);
      const file = "dist/" + (path.pathname.slice(14) || "index.html");
      assert.ok(existsSync(file), file);
      if (path.hash && !file.endsWith("components.html"))
        assert.ok(
          readFileSync(file, "utf8").includes(
            'id="' + path.hash.slice(1) + '"',
          ),
          name + url,
        );
    }
  }
});

test("the playground loads content-versioned scripts and styles", () => {
  const html = readFileSync("dist/index.html", "utf8");
  for (const asset of ["browser.js", "site.css", "ux/dashboard.css"]) {
    assert.ok(html.includes(asset + "?v="));
  }
});

test("the selected deployment links to the correct demo", () => {
  const html = readFileSync("dist/index.html", "utf8");
  if (process.env.PUBLIC_STUDIO === "1") {
    assert.match(html, /href="https:\/\/a2ui-demo\.hrabovskyjan\.cz\/"/);
    assert.match(html, /Launch interactive demo/);
    assert.match(html, /View source on GitHub/);
    assert.doesNotMatch(html, /Describe your dashboard/);
    assert.match(readFileSync("dist/cookbook.html", "utf8"), /Switch to Sam/);
  } else {
    assert.match(html, /Try the playground/);
    assert.doesNotMatch(html, /a2ui-demo\.hrabovskyjan\.cz/);
  }
});
