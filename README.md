# A2UI for PHP and Symfony

[Website](https://a2ui.hrabovskyjan.cz/) · [Documentation](https://a2ui.hrabovskyjan.cz/quickstart.html) · [Component catalog](https://a2ui.hrabovskyjan.cz/components.html) · [Symfony Studio](https://a2ui-demo.hrabovskyjan.cz/)

Static English documentation and examples for [A2UI Bundle](https://github.com/hrabosh/a2ui-bundle) and [A2UI UX](https://github.com/hrabosh/a2ui-ux). All generated layouts use a live server request. Opening the sample views and client-side filtering use no quota. The [24-second walkthrough](https://a2ui.hrabovskyjan.cz/#video) shows an actual Studio request at real speed, filtering 360 sample inspections to 97 in Brno and inspecting the A2UI JSON. The server validates a closed layout schema. Never put API credentials in this repository or Pages builds.

## Local development

Use Node.js 24 and Python 3. From the repository root run

```sh
npm ci
npm run build
npm test
node redirects.mjs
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
- CI publishes only compatibility redirects to GitHub Pages. Old playground links open Studio. Documentation links retain the path, query and fragment. Run `node redirects.mjs` after the build before running browser tests.

## Production

Run `docker compose up -d --wait --build` on the VPS. The production reverse proxy serves [the website](https://a2ui.hrabovskyjan.cz/) from 127.0.0.1:8092. [Symfony Studio](https://a2ui-demo.hrabovskyjan.cz/) runs independently. No API credentials belong here.

## Optional analytics

The two production sites share one GA4 stream and a six-month consent preference.
The Google tag only loads after **Allow**. **Cookie settings → Decline** revokes
consent and clears the prefixed GA cookies. Local builds do not load Google.
Keep enhanced measurement disabled in the stream. Never attach prompts,
generated content, view names, user IDs, form fields or error messages to events.
Page URLs retain only campaign source, medium and campaign name (use public
slugs only). The referrer is reduced to its origin. Keep the two scripts
(`public/analytics.js` and Studio's `public/studio.analytics.js`) in sync.

After deploying both containers, check Network in a fresh browser before and
after opting in, then verify both hostnames in GA4 Realtime. Automated tests
intercept the Google script without sending traffic to Analytics.

Website events are `open_studio`, `github_click` and `copy_install_command` (after successful clipboard access).
