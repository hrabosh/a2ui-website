# A2UI for PHP and Symfony

[Website](https://hrabosh.github.io/a2ui-website/) · [Documentation](https://hrabosh.github.io/a2ui-website/quickstart.html) · [Component catalog](https://hrabosh.github.io/a2ui-website/components.html) · [Playground](https://hrabosh.github.io/a2ui-website/#playground)

Static English documentation and examples for [A2UI Bundle](https://github.com/hrabosh/a2ui-bundle) and [A2UI UX](https://github.com/hrabosh/a2ui-ux). All generated layouts use a live server request. Opening the sample views and client-side filtering use no quota. The recording uses a real response with the wait shortened. The server validates a closed layout schema. Never put API credentials in this repository or Pages builds.

## Local development

Use Node.js 24 and Python 3. From the repository root run

```sh
npm ci
npm run build
npm test
npx playwright install chromium
npx playwright test
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8080/. Build again after editing. React renders the initial HTML at build time. Only the home page and catalog hydrate. Markdown is trusted project content. Keep URLs relative for project Pages.

## Maintenance

- Edit the page map in build.mjs and articles in docs/. The initial guides come from a2ui-bundle at cf078dd and a2ui-ux at 06f0770 under MIT.
- The UX browser runtime lives in lib/ux and public/ux. Refresh both together from a2ui-ux/public. Keep the upstream license and the OFL notices in public/type.
- For static Twig examples, check out a2ui-ux as a sibling, install its dependencies with Composer on PHP 8.5 and run `php snapshots.php` here. Review lib/snapshots.json alongside app/catalog.tsx. Only trusted, generated HTML belongs in this fixture.
- Schema widgets document a server contract. The other widgets use the browser runtime or generated Twig previews.
- Pull requests run link, layout and Chromium checks. A successful push to main publishes only dist through GitHub Pages with the GitHub Actions source. The workflow can also be started manually.

## Public Studio cutover

Deploy the demo first using [its guide](https://github.com/hrabosh/a2ui-demo/blob/main/deploy/PUBLIC.md). Run `docker compose up -d --wait --build` here for the Studio edition on 127.0.0.1:8092. Proxy a2ui.hrabovskyjan.cz to that loopback port using the existing TLS proxy. Only serve the built dist directory. Never pass an API key to this repository. For a manual build use `PUBLIC_STUDIO=1 npm run build && PUBLIC_STUDIO=1 npm test`.

The default GitHub Pages build retains the original playground. After verifying both HTTPS sites, set the repository Actions variable PUBLIC_STUDIO to 1 and run the Website workflow on main to send existing Pages links to Studio. The #playground anchor remains usable. To roll back, remove that variable and rerun. Avoid enabling two paid AI backends at the same time.
