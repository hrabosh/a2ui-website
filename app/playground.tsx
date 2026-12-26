"use client";
import { useEffect, useRef, useState } from "react";
import {
  Braces,
  LayoutDashboard,
  RefreshCw,
  MessagesSquare,
  ArrowUpRight,
} from "lucide-react";
import { allowed, layout } from "../lib/plans.mjs";
import { datasets } from "../lib/orders.mjs";
import Copy from "./copy";

const endpoint =
  "https://a2ui-symfony-playground.divinelapwing7.chatgpt.site/api/plan";
const examples = {
  orders: "Compare sales by category, highest value first",
  visits: "Count clinic visits by status",
  inspections: "Compare inspection costs by city, highest bills first",
  receipts: "Show a board of receipts by status",
  assets: "List assets in Brno by highest value",
};
type Dataset = keyof typeof datasets;
type Plan = {
  city: string;
  sort: string;
  group: string;
  measure: string;
  view: string;
};
const start: Plan = {
  group: "category",
  city: "all",
  measure: "amount",
  sort: "newest",
  view: "chart",
};
type Entry = { dataset: Dataset; plan: Plan };
const label = ({ dataset, plan }: Entry) =>
  [
    datasets[dataset].name,
    plan.view,
    plan.group,
    plan.city,
    plan.measure,
    plan.sort,
  ].join(" · ");
export default function Playground() {
  const [dataset, choose] = useState<Dataset>("orders");
  const [history, remember] = useState<Entry[]>([]);
  const [saved, save] = useState<Entry[]>([]);
  const [generated, mark] = useState(false);
  const [busy, lock] = useState(false);
  const [prompt, write] = useState(""),
    [plan, setPlan] = useState(start),
    [inspect, toggle] = useState(false);
  const [turns, setTurns] = useState<(Entry & { question: string })[]>([]);
  const [mobilePreview, setMobilePreview] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = thread.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, busy]);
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
      const widgets = layout(plan, datasets[dataset].name) as [
        string,
        string,
        Record<string, string>,
      ][];
      const components = widgets.map(([component, title, options], i) => {
        const node = document.createElement("section");
        node.className = "card panel " + component.toLowerCase();
        node.dataset.kind = component;
        node.dataset.options = JSON.stringify({
          dataset,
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
          dataset,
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
              surfaceId: dataset,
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
        await engine.mountData(root, datasets);
      }
    }
    render().catch(() => {
      if (!cancelled)
        report("Couldn't load the dashboard. Reload this page to try again.");
    });
    return () => {
      cancelled = true;
    };
  }, [plan, reset, dataset]);
  const storage = "a2ui.demo.views.v1";
  useEffect(() => {
    try {
      const entries = JSON.parse(localStorage.getItem(storage) || "[]");
      if (Array.isArray(entries))
        save(
          entries
            .slice(0, 8)
            .filter(
              (e) =>
                e &&
                typeof e.dataset === "string" &&
                Object.hasOwn(datasets, e.dataset) &&
                allowed(e.plan),
            ),
        );
    } catch {}
  }, []);
  function persist(entries: Entry[]) {
    try {
      localStorage.setItem(storage, JSON.stringify(entries));
      save(entries);
      report("Saved views updated on this device.");
    } catch {
      report("Storage is unavailable on this device.");
    }
  }
  function show(entry: Entry, isGenerated = true, keepChat = false) {
    if (!keepChat) setTurns([]);
    setMobilePreview(isGenerated);
    if (!keepChat) last.current = null;
    toggle(false);
    choose(entry.dataset);
    setPlan(entry.plan);
    clear((n) => n + 1);
    mark(isGenerated);
    write("");
    report("");
  }
  function adjust(change: Partial<Plan>) {
    setPlan({ ...plan, ...change });
    mark(true);
    report("");
  }
  async function run() {
    if (busy || !prompt.trim()) return;
    lock(true);
    report("Generating your view…");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        headers: { "Content-Type": "application/json", "X-A2UI": "1" },
        body: JSON.stringify({
          dataset,
          prompt,
          previous: generated ? plan : undefined,
        }),
        signal: AbortSignal.timeout(25000),
      });
      if (response.status === 429) {
        report(
          "Generation limit reached. You can still change the layout or open a saved view.",
        );
        return;
      }
      if (!response.ok) throw Error();
      const result = await response.json();
      if (!allowed(result.plan)) throw Error();
      const entry = { dataset, plan: result.plan };
      show(entry, true, true);
      setTurns((items) =>
        [...items, { ...entry, question: prompt.trim() }].slice(-10),
      );
      remember((items) => [entry, ...items].slice(0, 10));
      report("View generated. Ask for a change or explore the results.");
    } catch {
      report("Generation failed. Your current view is still available.");
    } finally {
      lock(false);
    }
  }
  const current = { dataset, plan };
  return (
    <article className="lab">
      <div className="lab-head">
        <div className="studio-tabs">
          {(Object.keys(datasets) as Dataset[]).map((key) => (
            <button
              type="button"
              disabled={busy}
              aria-pressed={key === dataset}
              key={key}
              onClick={() => show({ dataset: key, plan: start }, false)}
            >
              {datasets[key].name} <small>{datasets[key].rows.length}</small>
            </button>
          ))}
        </div>
        <div className="library">
          <button
            type="button"
            disabled={
              busy ||
              saved.some((e) => label(e) === label(current)) ||
              saved.length >= 8
            }
            onClick={() => persist([current, ...saved])}
          >
            Save layout
          </button>
          {history.length > 0 && (
            <select
              disabled={busy}
              aria-label="History"
              value=""
              onChange={(e) => show(history[Number(e.target.value)])}
            >
              <option disabled value="">
                History ({history.length})
              </option>
              {history.map((e, i) => (
                <option value={i} key={i}>
                  {label(e)}
                </option>
              ))}
            </select>
          )}
          {saved.length > 0 && (
            <details>
              <summary>Saved ({saved.length}/8)</summary>
              {saved.map((e, i) => (
                <div key={i}>
                  <button disabled={busy} type="button" onClick={() => show(e)}>
                    {label(e)}
                  </button>
                  <button
                    type="button"
                    onClick={() => persist(saved.filter((_, j) => i !== j))}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </details>
          )}
        </div>
      </div>
      <div className="phone-switch">
        <button
          aria-pressed={!mobilePreview}
          onClick={() => setMobilePreview(false)}
        >
          Chat
        </button>
        <button
          aria-pressed={mobilePreview}
          onClick={() => setMobilePreview(true)}
        >
          Dashboard
        </button>
      </div>
      <div className="workbench" data-preview={mobilePreview}>
        <div className="compose">
          <div className="chat-title">
            <MessagesSquare size={18} /> Conversation
            <button
              type="button"
              disabled={busy}
              onClick={() => show({ dataset, plan: start }, false)}
            >
              New chat
            </button>
          </div>
          <div
            className="thread"
            ref={thread}
            role="log"
            aria-label="Conversation"
          >
            <strong>{datasets[dataset].name}</strong>
            <p>
              What would you like to explore in these{" "}
              {datasets[dataset].rows.length} records?
            </p>
            {turns.map(({ question, dataset, plan }, i) => (
              <div key={i}>
                <div className="question">{question}</div>
                <button
                  className="reply"
                  disabled={busy}
                  onClick={() => show({ dataset, plan }, true, true)}
                >
                  <LayoutDashboard size={16} />{" "}
                  <span>
                    View {i + 1} · {plan.view}{" "}
                    <small>
                      {plan.city === "all" ? "All cities" : plan.city} ·{" "}
                      {plan.sort} first
                    </small>
                  </span>
                </button>
              </div>
            ))}
            {busy && <div className="question">{prompt}</div>}
          </div>
          <div className="presets">
            {[
              generated
                ? "Only show Brno, highest value first"
                : examples[dataset],
              "Count by city",
              "Board by status",
            ].map((p) => (
              <button
                type="button"
                disabled={busy}
                key={p}
                onClick={() => write(p)}
              >
                {p}
                <ArrowUpRight size={14} />
              </button>
            ))}
          </div>
          <div role="status">{notice}</div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run();
            }}
          >
            <textarea
              aria-label="Describe your dashboard"
              rows={3}
              placeholder={
                generated ? "Ask for a change…" : "Describe your dashboard…"
              }
              disabled={busy}
              value={prompt}
              onChange={(e) => write(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              required
              maxLength={240}
            />
            <button className="solid" disabled={busy || !prompt.trim()}>
              {busy ? "Working…" : generated ? "Update view" : "Generate"}
            </button>
          </form>
        </div>
        <div className="screen">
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
                  show({ dataset, plan: start }, false);
                  setMobilePreview(true);
                }}
              >
                <RefreshCw size={15} />
                Reset
              </button>
            )}
          </div>
          {!inspect && (
            <div className="tune" role="group" aria-label="Layout options">
              {["chart", "board", "table"].map((view) => (
                <button
                  type="button"
                  disabled={busy}
                  key={view}
                  aria-pressed={plan.view === view}
                  onClick={() => {
                    if (view !== plan.view) adjust({ view });
                  }}
                >
                  {view}
                </button>
              ))}
              {plan.view !== "table" && (
                <select
                  aria-label="Group by"
                  disabled={busy}
                  value={plan.group}
                  onChange={(e) => adjust({ group: e.target.value })}
                >
                  <option value="category">By category</option>
                  <option value="location">By city</option>
                  <option value="status">By status</option>
                </select>
              )}
              {plan.view === "chart" && (
                <select
                  aria-label="Measure"
                  disabled={busy}
                  value={plan.measure}
                  onChange={(e) => adjust({ measure: e.target.value })}
                >
                  <option value="amount">Value</option>
                  <option value="count">Count</option>
                </select>
              )}
            </div>
          )}
          <div className="runtime" hidden={inspect} ref={host} />
          {inspect && (
            <pre className="json">
              <code>{spec}</code>
            </pre>
          )}
        </div>
      </div>
    </article>
  );
}
