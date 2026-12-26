import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
const out = "dist/legacy";
mkdirSync(out, { recursive: true });
for (const name of readdirSync("dist").filter((file) =>
  file.endsWith(".html"),
)) {
  const target =
    "https://a2ui.hrabovskyjan.cz/" + (name === "index.html" ? "" : name);
  writeFileSync(
    out + "/" + name,
    `<!doctype html><html lang="en"><meta charset="utf-8">
<title>A2UI has moved</title><link rel="canonical" href="${target}">
<script>
const demo = location.hash === "#playground";
const url = new URL(demo ? "https://a2ui-demo.hrabovskyjan.cz/" : "${target}");
url.search = location.search;
if (!demo) url.hash = location.hash;
location.replace(url.href);
</script>
<p><a href="${target}">Open the A2UI website</a> or <a href="https://a2ui-demo.hrabovskyjan.cz/">launch Symfony Studio</a>.</p></html>`,
  );
}
for (const name of ["walkthrough.mp4", "walkthrough.jpg"])
  cpSync("dist/" + name, out + "/" + name);
