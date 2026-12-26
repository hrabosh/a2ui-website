"use client";
import { useState } from "react";
import {
  ChartNoAxesCombined,
  ShoppingBag,
  Sparkles,
  MapPin,
  ChevronDown,
} from "lucide-react";
import { periods, source } from "../lib/orders.mjs";

export default function Preview() {
  const [city, setCity] = useState("All cities");
  const [measure, setMeasure] = useState("Revenue");
  const [point, setPoint] = useState<number | null>(null);
  const rows = periods.map((batch) =>
    batch.filter((row) => city === "All cities" || row.location === city),
  );
  const revenue = rows.map((batch) =>
    batch.reduce((total, row) => total + row.amount, 0),
  );
  const count = rows.map((batch) => batch.length);
  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
  const money = (n: number) => n.toLocaleString("en-US") + " CZK";
  const values = measure === "Revenue" ? revenue : count;
  const max = Math.max(...values) * 1.13;
  const points = values.map((v, i) => [i * 40 + 2, 136 - (130 * v) / max]);
  const d = points
    .map(([x, y], i) =>
      i
        ? `C` +
          (x - 21) +
          " " +
          points[i - 1][1] +
          " " +
          (x - 19) +
          " " +
          y +
          " " +
          x +
          " " +
          y
        : "M" + x + " " + y,
    )
    .join(" ");
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return (
    <div className="visual">
      <div className="snapshot">
        <div className="ask">
          <Sparkles size={20} />
          <span>
            Show {measure.toLowerCase()}{" "}
            {city === "All cities" ? "across all cities" : "in " + city} for the
            last six months.
          </span>
        </div>
        <div className="snapbody">
          <div className="snapshotTitle">
            <b>Store overview</b>
            <label>
              <MapPin size={15} />
              <select
                aria-label="Preview city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
              >
                {[
                  "All cities",
                  ...new Set(source.orders.rows.map((row) => row.location)),
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>
          <div className="stats">
            {["Revenue", "Orders"].map((m, i) => (
              <button
                type="button"
                key={m}
                aria-pressed={measure === m}
                onClick={() => setMeasure(m)}
              >
                <span>
                  {i ? (
                    <ShoppingBag size={15} />
                  ) : (
                    <ChartNoAxesCombined size={16} />
                  )}
                  {m}
                </span>
                <b>{i ? sum(count) : money(sum(revenue))}</b>
              </button>
            ))}
          </div>
          <div className="linechart" onPointerLeave={() => setPoint(null)}>
            <svg
              aria-label={measure + " in two-week periods"}
              viewBox="0 0 444 140"
              preserveAspectRatio="none"
              role="img"
            >
              <defs>
                <linearGradient id="tint" x1="0" x2="0" y1="0" y2="1">
                  <stop stopColor="#7855ff" stopOpacity=".4" />
                  <stop offset="1" stopColor="#a091ff" stopOpacity=".02" />
                </linearGradient>
              </defs>
              {[15, 55, 95, 135].map((y) => (
                <path
                  key={y}
                  d={"M0 " + y + "h444"}
                  stroke="#e9e7f2"
                  strokeDasharray="4 4"
                />
              ))}
              <path d={d + "L442 140H2Z"} fill="url(#tint)" />
              <path
                d={d}
                stroke="#6746f4"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
                fill="none"
              />
              {points.map(([x, y], i) => (
                <g key={i}>
                  {i === (point ?? 11) && (
                    <>
                      <circle cx={x} cy={y} r={10} fill="#755fff30" />
                      <circle
                        cx={x}
                        cy={y}
                        r={5}
                        fill="#6842f0"
                        stroke="white"
                        strokeWidth="2"
                      />
                    </>
                  )}
                  <rect
                    x={x - 20}
                    y="0"
                    width="40"
                    height="140"
                    fill="transparent"
                    onPointerEnter={() => setPoint(i)}
                  />
                </g>
              ))}
            </svg>
            {point !== null && (
              <output
                style={{
                  left: Math.min(78, Math.max(22, (point / 11) * 100)) + "%",
                }}
              >
                {months[Math.floor(point / 2)]} {point % 2 ? "16–29" : "1–14"} ·{" "}
                {measure === "Revenue" ? money(values[point]) : values[point]}
              </output>
            )}
          </div>
          <div className="months">
            {months.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
