"use client";

import { useId, useState } from "react";
import { BarChart3 } from "lucide-react";
import type { ComparisonItem, PlanMetrics } from "@/lib/compare";
import { formatCurrency, formatMonthly } from "@/lib/format";

type MetricId = "borrowed" | "repaid" | "monthly" | "aid";

const METRICS: {
  id: MetricId;
  label: string;
  tabLabel: string;
  helper: string;
  format: (value: number) => string;
  get: (metrics: PlanMetrics) => number | null;
}[] = [
  {
    id: "borrowed",
    label: "Total borrowed across college",
    tabLabel: "Borrowed",
    helper: "Shorter bars are better. This is the loan total each plan leaves you with.",
    format: formatCurrency,
    get: (metrics) => metrics.borrowed,
  },
  {
    id: "repaid",
    label: "Total repaid after graduation",
    tabLabel: "Repaid",
    helper: "Shorter bars are better. This includes interest over the life of the loans.",
    format: formatCurrency,
    get: (metrics) => metrics.totalRepaid,
  },
  {
    id: "monthly",
    label: "Lowest fixed monthly payment",
    tabLabel: "Monthly",
    helper: "Shorter bars are better. This is the lowest fixed payment that still clears the loans.",
    format: formatMonthly,
    get: (metrics) => metrics.lowestMonthlyPayment,
  },
  {
    id: "aid",
    label: "Estimated aid and scholarships per year",
    tabLabel: "Aid / yr",
    helper: "Longer bars are better. This is the grant and scholarship estimate for year one.",
    format: formatCurrency,
    get: (metrics) => metrics.aidPerYear,
  },
];

const BAR_COLORS = ["bar-sage", "bar-clay", "bar-gold", "bar-teal"];

export function MetricChart({ items }: { items: ComparisonItem[] }) {
  const [metricId, setMetricId] = useState<MetricId>("borrowed");
  const panelId = useId();
  const metric = METRICS.find((entry) => entry.id === metricId) ?? METRICS[0];

  const values = items.map((item) => ({
    item,
    value: metric.get(item.metrics),
  }));
  const maxValue = Math.max(
    1,
    ...values.map((entry) =>
      typeof entry.value === "number" && Number.isFinite(entry.value)
        ? entry.value
        : 0,
    ),
  );

  const summary = values
    .map(({ item, value }) =>
      value === null
        ? `${item.offer.college.name}: no workable plan`
        : `${item.offer.college.name}: ${metric.format(value)}`,
    )
    .join(". ");

  return (
    <section className="chart-card" aria-labelledby={`${panelId}-title`}>
      <div className="chart-head">
        <div>
          <p className="eyebrow">
            <BarChart3 size={14} aria-hidden="true" />
            Visual comparison
          </p>
          <h2 id={`${panelId}-title`}>{metric.label}</h2>
          <p className="chart-helper">{metric.helper}</p>
        </div>
        <div className="chart-tabs" role="tablist" aria-label="Choose comparison metric">
          {METRICS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={metricId === entry.id}
              className={`chart-tab ${metricId === entry.id ? "is-active" : ""}`}
              onClick={() => setMetricId(entry.id)}
            >
              {entry.tabLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-rows" role="img" aria-label={summary}>
        {values.map(({ item, value }, index) => {
          const shortName =
            item.offer.college.short_name || item.offer.college.name;
          const noPlan = !item.metrics.feasible;
          const numeric = typeof value === "number" && Number.isFinite(value);
          const width = numeric && value > 0 ? Math.max(4, (value / maxValue) * 100) : 0;
          return (
            <div className="chart-row" key={item.offer.id}>
              <div className="chart-row-label">
                <span
                  className={`chart-swatch ${BAR_COLORS[index % BAR_COLORS.length]}`}
                  aria-hidden="true"
                />
                <span className="chart-name" title={item.offer.college.name}>
                  {shortName}
                </span>
              </div>
              <div className="chart-track">
                {noPlan ? (
                  <span className="chart-noplan">No workable plan</span>
                ) : (
                  <div
                    className={`chart-bar ${BAR_COLORS[index % BAR_COLORS.length]}`}
                    style={{ width: `${width}%` }}
                  />
                )}
              </div>
              <div className={`chart-value ${noPlan ? "chart-value-muted" : ""}`}>
                {noPlan
                  ? "Not feasible"
                  : numeric
                    ? metric.format(value)
                    : "Not available"}
              </div>
            </div>
          );
        })}
      </div>

      <details className="chart-table-details">
        <summary>View this chart as a table</summary>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Offer</th>
                <th scope="col">{metric.tabLabel}</th>
              </tr>
            </thead>
            <tbody>
              {values.map(({ item, value }) => (
                <tr key={item.offer.id}>
                  <th scope="row">{item.offer.college.name}</th>
                  <td>
                    {item.metrics.feasible && typeof value === "number"
                      ? metric.format(value)
                      : "No workable plan"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
