import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { allowed, interpret, layout } from "../lib/plans.mjs";
test("recognized prompts only emit known layouts", () => {
  assert.equal(interpret(""), null);
  for (const prompt of [
    "Brno orders",
    "status board",
    "count by city",
    "table",
  ])
    assert.ok(allowed(interpret(prompt)));
  assert.equal(layout(interpret("status board"))[2][0], "DataBoard");
  assert.equal(interpret("Brno highest first").city, "Brno");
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
