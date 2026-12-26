import Catalog from "./catalog";
import {
  BookOpen,
  GitBranch,
  Play,
  Braces,
  CodeXml,
  Layers3,
  ShieldCheck,
} from "lucide-react";
import Preview from "./preview";

import Copy from "./copy";

const studioUrl = "https://a2ui-demo.hrabovskyjan.cz/";

const core = "https://github.com/hrabosh/a2ui-bundle",
  ux = "https://github.com/hrabosh/a2ui-ux";
const command = "composer require hrabosh/a2ui-ux:^0.1";
export default function Page({ route }: { route: string }) {
  return (
    <>
      <header className="mast">
        <nav className="shell">
          <a className="brand" href="./">
            <img src="./favicon.svg" alt="" width="34" height="34" />
            A2UI <span>Bundle</span>
          </a>
          <div className="links">
            <a href={studioUrl}>Demo</a>
            <a href="components.html">Components</a>
            <a href="quickstart.html">Docs</a>
            <a href="cookbook.html">Cookbook</a>
          </div>
          <a className="gh" href={core}>
            <GitBranch size={17} />
            GitHub
          </a>
        </nav>
      </header>
      {route === "home" ? (
        <main id="home">
          <section className="intro">
            <div className="shell hero">
              <div>
                <a className="release" href={core + "/releases/tag/v0.1.0"}>
                  <Layers3 size={15} /> v0.1.0 <span /> Open source · MIT
                </a>
                <h1>
                  Generative UI
                  <br />
                  for <em>Symfony.</em>
                </h1>
                <p>
                  Turn Doctrine fields into interactive dashboards. Your PHP
                  code decides what users can see. AI chooses how to show it.
                </p>
                <div className="ctas">
                  <a className="solid" href={studioUrl}>
                    <Play size={16} fill="currentColor" />
                    Launch interactive demo
                  </a>
                  <a className="outline" href={core}>
                    <BookOpen size={18} />
                    View bundle on GitHub
                  </a>
                </div>
              </div>
              <Preview />
            </div>
          </section>
          <div className="facts">
            <div className="shell">
              <span>
                <CodeXml />
                PHP 8.5+
              </span>
              <span>
                <Layers3 />
                Symfony 7.4 &amp; 8.x
              </span>
              <span>
                <Braces />
                A2UI 1.0 subset
              </span>
              <span>
                <ShieldCheck />
                Symfony Security
              </span>
            </div>
          </div>
          <section className="shell zone" id="playground">
            <div className="kicker">A2UI Studio</div>
            <h2>Explore a live Symfony application.</h2>
            <p className="lede">
              Compare equipment costs, filter a chart and ask for a different
              view. Save it, switch roles and see how permissions change the
              data. Your workspace lasts up to 24 hours. No signup required.
            </p>
            <div className="ctas">
              <a className="solid" href={studioUrl}>
                <Play size={16} />
                Launch interactive demo
              </a>
              <a className="outline" href="cookbook.html">
                Try a walkthrough
              </a>
            </div>
          </section>
          <section className="showcase" id="video">
            <div className="shell split">
              <div>
                <div className="kicker">Live Symfony Studio</div>
                <h2>From 360 inspections to 97 in Brno.</h2>
                <p>
                  Watch Studio generate a dashboard from one prompt. Select Brno
                  in the chart to filter the table, then inspect the A2UI JSON
                  behind the view.
                </p>
                <p className="note">
                  24 seconds · Real-time recording with sample data · No audio
                </p>
                <a
                  className="plain"
                  href="./walkthrough.mp4?v=studio1"
                  download
                >
                  Download the video (MP4)
                </a>
              </div>
              <video
                controls
                playsInline
                preload="none"
                poster="./walkthrough.jpg?v=studio1"
                aria-label="Symfony Studio generates an inspection dashboard, filters by Brno and shows A2UI JSON"
                src="./walkthrough.mp4?v=studio1"
              />
            </div>
          </section>
          <section className="shell zone install" id="quickstart">
            <div className="kicker">Quickstart</div>
            <h2>Render your first view.</h2>
            <p className="lede">
              Start in a Symfony web app with Twig, Flex and PHP 8.5+. The UX
              package installs the core bundle. This example runs without an API
              key.
            </p>
            <div className="terminal">
              <code>{command}</code>
              <Copy value={command} />
            </div>
            <div className="steps">
              <div>
                <h3>Register the bundles</h3>
                <p>
                  Follow the <a href="workspaces.html">Flex recipe guide</a> or
                  enable both bundles manually. Run{" "}
                  <code>php bin/console assets:install public</code>.
                </p>
                <h3>Render a static view</h3>
                <p>
                  Inject <code>DataCatalog</code> and <code>Dashboard</code> in
                  a controller. Return the rendered HTML inside your Twig
                  layout.
                </p>
                <h3>Connect a data source</h3>
                <p>
                  Declare allowed fields on a Doctrine entity. Scope the query
                  to the current tenant, then enable the Stimulus controller for
                  interactive views.
                </p>
              </div>
              <div className="snippet">
                <div>
                  <CodeXml size={17} />
                  DashboardController.php
                </div>
                <pre>
                  <code>
                    <i>use</i> Hrabosh\A2uiUx\DataCatalog;{"\n"}
                    <i>use</i> Hrabosh\A2uiUx\Dashboard;{"\n\n"}
                    <span>// Inside your controller action</span>
                    {"\n"}$view = $dashboard-&gt;render([{"\n"}{" "}
                    $catalog-&gt;block([{"\n"} <b>'kind'</b> =&gt;{" "}
                    <b>'Heading'</b>,{"\n"} <b>'title'</b> =&gt;{" "}
                    <b>'Inspection schedule'</b>,{"\n"} <b>'items'</b> =&gt; [],
                    {"\n"} ]),{"\n"}]);{"\n\n"}
                    <i>return</i> $this-&gt;render(<b>'report.html.twig'</b>, [
                    {"\n"} <b>'view'</b> =&gt; $view[<b>'html'</b>],{"\n"}]);
                  </code>
                </pre>
              </div>
            </div>
            <div className="ctas">
              <a className="solid" href="quickstart.html">
                <BookOpen size={17} />
                Full tutorial
              </a>
              <a className="outline" href="doctrine.html">
                Doctrine guide
              </a>
              <a className="outline" href={ux + "/issues/new"}>
                Give feedback
              </a>
            </div>
          </section>
        </main>
      ) : route === "components" ? (
        <Catalog />
      ) : (
        <main id="guide" />
      )}
      <footer>
        <div className="shell">
          <p>
            Independent MIT project by{" "}
            <a href="https://hrabovskyjan.cz/?utm_source=a2ui&amp;utm_medium=referral&amp;utm_campaign=playground">
              Jan Hrabovský
            </a>
            .<br />
            Unaffiliated with the A2UI and Symfony teams.
          </p>
          <div>
            <a href={core}>Core</a>
            <a href={ux}>UX</a>
            <a href="roadmap.html">Roadmap</a>
            <a href="https://packagist.org/packages/hrabosh/a2ui-ux">
              Packagist
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
