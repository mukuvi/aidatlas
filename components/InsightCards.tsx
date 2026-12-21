"use client";

import { motion } from "framer-motion";
import type { Insight } from "@/lib/compare";

export function InsightCards({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) return null;
  return (
    <section className="insights-section" aria-labelledby="insights-title">
      <div className="section-heading-row">
        <div>
          <span className="panel-label">Read the result</span>
          <h2 id="insights-title">What the numbers say</h2>
        </div>
        <p className="section-heading-note">
          Generated from the GradBuddy plans in this comparison.
        </p>
      </div>
      <div className="insight-grid">
        {insights.map((insight, index) => (
          <motion.article
            className={`insight-card insight-card-${insight.tone}`}
            key={insight.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: 0.48,
              delay: index * 0.07,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ y: -4 }}
          >
            <span className="insight-eyebrow">{insight.eyebrow}</span>
            <h3>{insight.title}</h3>
            <p>{insight.body}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
