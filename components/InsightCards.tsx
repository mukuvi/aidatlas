import {
  CalendarClock,
  CircleAlert,
  CircleDollarSign,
  PiggyBank,
  TrendingUp,
} from "lucide-react";
import type { Insight } from "@/lib/compare";

function InsightIcon({ id }: { id: string }) {
  if (id === "borrowing") return <PiggyBank size={20} aria-hidden="true" />;
  if (id === "monthly") return <CalendarClock size={20} aria-hidden="true" />;
  if (id === "minimums") return <TrendingUp size={20} aria-hidden="true" />;
  if (id === "no-plan") return <CircleAlert size={20} aria-hidden="true" />;
  return <CircleDollarSign size={20} aria-hidden="true" />;
}

export function InsightCards({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) return null;
  return (
    <section className="insights-section" aria-labelledby="insights-title">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Read the result</p>
          <h2 id="insights-title">What the numbers say</h2>
        </div>
        <p className="section-heading-note">
          Generated from the GradBuddy plans in this comparison.
        </p>
      </div>
      <div className="insight-grid">
        {insights.map((insight) => (
          <article
            className={`insight-card insight-card-${insight.tone}`}
            key={insight.id}
          >
            <div className="insight-top">
              <span className="insight-icon">
                <InsightIcon id={insight.id} />
              </span>
              <span className="insight-eyebrow">{insight.eyebrow}</span>
            </div>
            <h3>{insight.title}</h3>
            <p>{insight.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
