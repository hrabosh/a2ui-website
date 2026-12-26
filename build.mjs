import { createHash } from "node:crypto";
import { build } from "esbuild";
import { marked } from "marked";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { cpSync, readFileSync, writeFileSync, rmSync } from "node:fs";
const pages = {
  home: "Generative UI for Symfony",
  components: "Components",
  quickstart: "Quickstart",
  core: "Core bundle",
  interactive: "Symfony AI and forms",
  doctrine: "Doctrine and schemas",
  "private-views": "Private views",
  workspaces: "Sharing and profiling",
  cookbook: "Cookbook",
  roadmap: "Roadmap",
};
const studio = process.env.PUBLIC_STUDIO === "1";
const options = {
  bundle: true,
  jsx: "automatic",
  define: {
    "process.env.PUBLIC_STUDIO": JSON.stringify(studio ? "1" : "0"),
    "process.env.NODE_ENV": '"production"',
  },
};
rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
cpSync("app/globals.css", "dist/site.css");
await build({
  ...options,
  platform: "node",
  format: "esm",
  packages: "external",
  entryPoints: ["app/page.tsx"],
  outfile: ".build/page.mjs",
});
await build({
  ...options,
  format: "esm",
  splitting: true,
  minify: true,
  entryPoints: ["app/browser.tsx"],
  outdir: "dist",
});
function versioned(file) {
  const hash = createHash("sha256")
    .update(readFileSync("dist/" + file))
    .digest("hex");
  return file + "?v=" + hash.slice(0, 12);
}
const script = `<script type="module" src="${versioned("browser.js")}"></script>`;
const styles = ["site.css", "ux/dashboard.css"]
  .map((file) => `<link rel="stylesheet" href="${versioned(file)}">`)
  .join("");
const Page = (await import("./.build/page.mjs")).default;
function guide(route) {
  const repo = route === "quickstart" ? "a2ui-ux" : "a2ui-bundle";
  const md = readFileSync(
    "docs/" + (studio && route === "cookbook" ? "studio" : route) + ".md",
    "utf8",
  )
    .replaceAll(
      "https://a2ui-symfony-playground.divinelapwing7.chatgpt.site/",
      "./",
    )
    .replaceAll("https://github.com/hrabosh/a2ui-bundle/blob/main/docs/", "")
    .replaceAll("](../", "](https://github.com/hrabosh/" + repo + "/blob/main/")
    .replaceAll("](media/store.png)", "](store.png)")
    .replaceAll("](index.md", "](core.md")
    .replace(/\]\(([\w-]+)\.md/g, "]($1.html");
  const article = marked
    .parse(md)
    .replace(/<h([23])>(.*?)<\/h\1>/g, (_, n, label) => {
      const id = label
        .toLowerCase()
        .replace(/<[^>]*>|[^a-z0-9 -]/g, "")
        .replaceAll(" ", "-");
      return "<h" + n + ' id="' + id + '">' + label + "</h" + n + ">";
    });
  const nav = Object.entries(pages)
    .slice(2)
    .map(
      ([key, title]) =>
        '<a href="' +
        key +
        '.html" ' +
        (key === route ? 'aria-current="page"' : "") +
        ">" +
        title +
        "</a>",
    )
    .join("");
  return (
    '<main class="shell guide"><aside><strong>Documentation</strong>' +
    nav +
    '</aside><article class="prose">' +
    article +
    "</article></main>"
  );
}
for (const [route, title] of Object.entries(pages)) {
  const file = route === "home" ? "index" : route;
  let html = renderToString(createElement(Page, { route }));
  const interactive = ["home", "components"].includes(route);
  if (!interactive)
    html = html.replace('<main id="guide"></main>', () => guide(route));
  writeFileSync(
    "dist/" + file + ".html",
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} · A2UI Bundle</title><meta name="description" content="${title} — Build interactive dashboards with A2UI, PHP and Symfony."><link rel="icon" href="favicon.svg">${styles}</head><body data-route="${route}"><div id="app">${html}</div>${interactive ? script : ""}</body></html>`,
  );
}
