"use client";
import { useEffect, useRef, useState } from "react";
import {
  Braces,
  LayoutDashboard,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { allowed, interpret, layout } from "../lib/plans.mjs";
import { source } from "../lib/orders.mjs";
import Copy from "./copy";

const endpoint =
  "https://a2ui-symfony-playground.divinelapwing7.chatgpt.site/api/plan";
const presets = [
  "Show revenue by category",
  "Count orders by city",
  "Build a board by status",
  "Brno table only, highest first",
];
type Plan = {
  city: string;
  sort: string;
  group: string;
  measure: string;
  view: string;
};
const start = interpret(presets[0]) as Plan;
export default function Playground() {
  const [prompt, write] = useState(presets[0]),
    [plan, setPlan] = useState(start),
    [inspect, toggle] = useState(false);
  const [notice, report] = useState("");
  const [spec, setSpec] = useState("");
  const [reset, clear] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  const last = useRef<Plan | null>(null);
  useEffect(() => {
    let cancelled = false;
    async function render() {
      const engine = await import("../lib/ux/explorer.js");
      const target = host.current;
      if (cancelled || !target) return;
      const root = document.createElement("div");
      root.className = "a2ui-ux";
      const column = document.createElement("div");
      column.className = "a2ui-column";
      root.appendChild(column);
      const widgets = layout(plan) as [
        string,
        string,
        Record<string, string>,
      ][];
      const components = widgets.map(([component, title, options], i) => {
        const node = document.createElement("section");
        node.className = "card panel " + component.toLowerCase();
        node.dataset.kind = component;
        node.dataset.options = JSON.stringify({
          dataset: "orders",
          ...options,
        });
        const headline = document.createElement("h2");
        headline.textContent = title;
        const content = document.createElement("div");
        content.className = "content";
        node.appendChild(headline);
        node.appendChild(content);
        column.appendChild(node);
        return {
          id: "part_" + i,
          component,
          "@catalogId": "urn:hrabosh:a2ui-ux:1",
          title,
          dataset: "orders",
          ...options,
        };
      });
      const parent = {
        id: "root",
        component: "Column",
        children: components.map((c) => c.id),
      };
      setSpec(
        JSON.stringify(
          {
            version: "1.0",
            createSurface: {
              surfaceId: "orders",
              catalogId:
                "https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json",
              components: [parent, ...components],
            },
          },
          null,
          2,
        ),
      );
      const previous = last.current;
      last.current = plan;
      if (
        target.firstElementChild &&
        previous &&
        previous.group !== plan.group &&
        previous.view === "chart" &&
        plan.view === "chart" &&
        previous.measure === plan.measure &&
        previous.city === plan.city &&
        previous.sort === plan.sort
      ) {
        await engine.patchComponent(
          target.firstElementChild,
          root.innerHTML,
          3,
        );
      } else {
        target.replaceChildren(root);
        await engine.mountData(root, source);
      }
    }
    render().catch(() => {
      if (!cancelled)
        report("Couldn't load the dashboard. Reload this page to try again.");
    });
    return () => {
      cancelled = true;
    };
  }, [plan, reset]);
  const apply = (value: Plan) => {
    toggle(false);
    setPlan(value);
    report("");
  };
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (r) => {
        if (r.ok && (await r.json()).available === true) setAvailable(true);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const [ai, setAi] = useState(false);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (busy || !prompt.trim()) return;
    if (ai) {
      setBusy(true);
      report("Asking OpenAI to choose a layout…");
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          redirect: "error",
          headers: { "Content-Type": "application/json", "X-A2UI": "1" },
          body: JSON.stringify({ prompt }),
          signal: AbortSignal.timeout(25000),
        });
        if (response.ok) {
          const { plan } = await response.json();
          if (allowed(plan)) {
            apply(plan);
            report("OpenAI selected this layout.");
            return;
          }
        }
        report(
          response.status === 429
            ? "Demo limit reached. Try local mode."
            : "AI is unavailable. Try local mode.",
        );
      } catch {
        report("Could not reach the demo. Try local mode.");
      } finally {
        setBusy(false);
      }
      return;
    }
    const value = interpret(prompt);
    if (value) apply(value as Plan);
    else
      report(
        "Try orders by city, category or status, or choose an example below.",
      );
  }
  return (
    <article className="lab">
      <div className="compose">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            run();
          }}
        >
          <SlidersHorizontal size={19} />
          <input
            aria-label="Describe your order dashboard"
            required
            disabled={busy}
            maxLength={240}
            value={prompt}
            onChange={(event) => write(event.target.value)}
          />
          <button className="solid" disabled={busy || !prompt.trim()}>
            {busy ? "Building…" : ai ? "Ask OpenAI" : "Build view"}
          </button>
        </form>
        <div className="presets">
          {presets.map((p, i) => (
            <button
              type="button"
              disabled={busy}
              key={p}
              onClick={() => {
                write(p);
                setAi(false);
                apply(interpret(p) as Plan);
              }}
            >
              {
                [
                  "Revenue by category",
                  "Orders by city",
                  "Status board",
                  "Brno orders",
                ][i]
              }
            </button>
          ))}
        </div>
        <div className="mode">
          {available && (
            <label>
              <input
                type="checkbox"
                checked={ai}
                disabled={busy}
                onChange={(event) => {
                  setAi(event.target.checked);
                  report("");
                }}
              />{" "}
              Use OpenAI
            </label>
          )}
          {ai
            ? "Ask OpenAI sends your prompt to our server and OpenAI. Use fictional data only. Limits per UTC day are 3 per IP and 20 overall. Presets return to local mode."
            : "Local mode · Keywords select a layout for 243 fictional orders. No model calls."}
        </div>
        <div role="status">{notice}</div>
      </div>
      <div className="labbar">
        <button
          type="button"
          aria-pressed={!inspect}
          onClick={() => toggle(false)}
        >
          <LayoutDashboard size={16} />
          Preview
        </button>
        <button
          type="button"
          aria-pressed={inspect}
          onClick={() => toggle(true)}
        >
          <Braces size={16} />
          A2UI JSON
        </button>
        {inspect ? (
          <Copy value={spec} />
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              write(presets[0]);
              setAi(false);
              last.current = null;
              apply(start);
              clear((i) => i + 1);
            }}
          >
            <RefreshCw size={15} />
            Reset
          </button>
        )}
      </div>
      <div className="runtime" hidden={inspect} ref={host} />
      {inspect && (
        <pre className="json">
          <code>{spec}</code>
        </pre>
      )}
    </article>
  );
}
