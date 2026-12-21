"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import type { ComparisonItem, PlanMetrics } from "@/lib/compare";
import { AnimatedNumber } from "./AnimatedNumber";

type MetricId = "borrowed" | "repaid" | "monthly" | "aid";

const METRICS: {
  id: MetricId;
  label: string;
  tabLabel: string;
  helper: string;
  suffix?: string;
  get: (metrics: PlanMetrics) => number | null;
}[] = [
  {
    id: "borrowed",
    label: "Total borrowed across college",
    tabLabel: "Borrowed",
    helper: "Shorter bars are better. This is the loan total each plan leaves you with.",
    get: (metrics) => metrics.borrowed,
  },
  {
    id: "repaid",
    label: "Total repaid after graduation",
    tabLabel: "Repaid",
    helper: "Shorter bars are better. This includes interest over the life of the loans.",
    get: (metrics) => metrics.totalRepaid,
  },
  {
    id: "monthly",
    label: "Lowest fixed monthly payment",
    tabLabel: "Monthly",
    helper: "Shorter bars are better. This is the lowest fixed payment that still clears the loans.",
    suffix: "/mo",
    get: (metrics) => metrics.lowestMonthlyPayment,
  },
  {
    id: "aid",
    label: "Estimated aid and scholarships per year",
    tabLabel: "Aid / yr",
    helper: "Longer bars are better. This is the grant and scholarship estimate for year one.",
    get: (metrics) => metrics.aidPerYear,
  },
];

const BAR_COLORS = ["bar-lime", "bar-sky", "bar-coral", "bar-gold"];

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
        : `${item.offer.college.name}: $${Math.round(value).toLocaleString("en-US")}${metric.suffix ?? ""}`,
    )
    .join(". ");

  return (
    <motion.section
      className="chart-card"
      aria-labelledby={`${panelId}-title`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="chart-head">
        <div>
          <span className="panel-label">
            <BarChart3 size={14} aria-hidden="true" />
            Visual comparison
          </span>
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
          const width =
            numeric && value > 0 ? Math.max(4, (value / maxValue) * 100) : 0;
          const colorClass = BAR_COLORS[index % BAR_COLORS.length];
          return (
            <motion.div
              className="chart-row"
              key={item.offer.id}
              layout
              transition={{ duration: 0.25 }}
            >
              <div className="chart-row-label">
                <span className={`chart-swatch ${colorClass}`} aria-hidden="true" />
                <span className="chart-name" title={item.offer.college.name}>
                  {shortName}
                </span>
              </div>
              <div className="chart-track">
                {noPlan ? (
                  <span className="chart-noplan">No workable plan</span>
                ) : (
                  <motion.div
                    className={`chart-bar ${colorClass}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${width}%` }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
              </div>
              <div className={`chart-value ${noPlan ? "chart-value-muted" : ""}`}>
                {noPlan ? (
                  "Not feasible"
                ) : numeric ? (
                  <AnimatedNumber
                    value={value}
                    prefix="$"
                    suffix={metric.suffix ?? ""}
                    duration={0.65}
                  />
                ) : (
                  "Not available"
                )}
              </div>
            </motion.div>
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
                      ? `$${Math.round(value).toLocaleString("en-US")}${metric.suffix ?? ""}`
                      : "No workable plan"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </motion.section>
  );
}
