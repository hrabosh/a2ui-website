import { useEffect, useRef, useState } from "react";
import snapshots from "../lib/snapshots.json";
import { source } from "../lib/orders.mjs";
import Copy from "./copy";

const widgets = {
  DataFilters: ["Filter orders", { location: "all", month: "all", query: "" }],
  DataMetrics: ["Order summary", {}],
  DataBars: ["Orders by city", { group: "location", measure: "count" }],
  DataTrend: ["Monthly sales", { measure: "amount" }],
  DataBoard: ["Shipping queue", { group: "status" }],
  DataGrid: ["Largest orders", { sort: "highest", pageSize: "5" }],
  SchemaFilters: ["Find equipment", {}],
  SchemaMetrics: ["Asset count", {}],
  SchemaBars: ["Equipment by site", { group: "site", measure: "count" }],
  SchemaGrid: [
    "Equipment register",
    { sort: "name", direction: "asc", pageSize: "10" },
  ],
};
const help = {
  SchemaFilters:
    "Searchable fields enable text search. Filterable dates and numbers expose range inputs.",
  SchemaMetrics:
    "The endpoint returns a count and the permitted aggregates for all matching records.",
  SchemaBars:
    "Group by a groupable field. Use count or a measure declared by the source.",
  SchemaGrid:
    "Sort by an authorized field and request pages of 5, 10, 25 or 50 records.",
};
const names = [...Object.keys(widgets), ...Object.keys(snapshots)];
function Demo({ kind }) {
  const ref = useRef(null);
  const schema = kind.startsWith("Schema");
  const [title, options] = widgets[kind] || [];
  const [block, html] = snapshots[kind] || [
    { kind, title, dataset: schema ? "assets" : "orders", ...options },
  ];
  const code = JSON.stringify(block, null, 2);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const run = async () => {
      const { mountData } = await import("../lib/ux/explorer.js");
      if (root.isConnected) await mountData(root, source);
    };
    run().catch(() => {
      root.textContent = "Preview unavailable. Reload to try again.";
    });
  }, [kind]);
  return (
    <article className="sample">
      <div className="kicker">
        {schema
          ? "Server contract"
          : html
            ? "Twig preview"
            : "Interactive data"}
      </div>
      <h2>{kind}</h2>
      {schema ? (
        <>
          <p>{help[kind]}</p>
          <p>
            This example requires a registered assets endpoint with site and
            name fields.{" "}
            <a href="doctrine.html#schema-driven-dashboards">
              Configure a Doctrine resource →
            </a>
          </p>
          <img
            src="inspections.png"
            alt="Example equipment dashboard in the Symfony application"
          />
        </>
      ) : (
        <div className="runtime">
          <div ref={ref} className="a2ui-ux">
            <div className="a2ui-column">
              {html ? (
                <div dangerouslySetInnerHTML={{ __html: html }} />
              ) : (
                <section
                  className={"card panel " + kind.toLowerCase()}
                  data-kind={kind}
                  data-options={JSON.stringify({
                    dataset: "orders",
                    ...options,
                  })}
                >
                  <h2>{title}</h2>
                  <div className="content" />
                </section>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="labbar">
        Block JSON <Copy value={code} />
      </div>
      <pre className="json">{code}</pre>
      <p>
        Pass the decoded object to <code>$catalog-&gt;block()</code>.{" "}
        <a href="quickstart.html">See the controller →</a>
      </p>
    </article>
  );
}
export default function Catalog() {
  const [active, set] = useState(names[0]);
  useEffect(() => {
    const change = () =>
      set(names.find((n) => location.hash === "#" + n) || names[0]);
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return (
    <main className="shell guide">
      <aside>
        <h1>Components</h1>
        {names.map((n) => (
          <a
            key={n}
            aria-current={active === n ? "page" : undefined}
            href={"#" + n}
          >
            {n}
          </a>
        ))}
      </aside>
      <Demo key={active} kind={active} />
    </main>
  );
}
