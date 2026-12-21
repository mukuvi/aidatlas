"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { offerRequestKey } from "@/lib/client";
import { buildInsights, compareResults, type OfferResult } from "@/lib/compare";
import { formatCurrency } from "@/lib/format";
import { US_STATES } from "@/lib/schemas";
import type { Scenario } from "@/lib/types";
import type { OfferResultState } from "@/lib/result-state";
import { InsightCards } from "./InsightCards";
import { MetricChart } from "./MetricChart";
import { OfferCard } from "./OfferCard";

export function ComparisonView({
  scenario,
  states,
  onEditProfile,
  onEditOffer,
  onShare,
  shareCopied,
  onDownloadPdf,
  onReset,
  onRetry,
}: {
  scenario: Scenario;
  states: Record<string, OfferResultState>;
  onEditProfile: () => void;
  onEditOffer: (offerId: string) => void;
  onShare: () => void;
  shareCopied: boolean;
  onDownloadPdf: () => void;
  onReset: () => void;
  onRetry: () => void;
}) {
  const effectiveStates = useMemo(() => {
    const map: Record<string, OfferResultState> = {};
    for (const offer of scenario.offers) {
      const key = offerRequestKey(scenario, offer);
      const existing = states[offer.id];
      map[offer.id] =
        existing && existing.key === key
          ? existing
          : { status: "loading", key };
    }
    return map;
  }, [scenario, states]);

  const loadingCount = scenario.offers.filter(
    (offer) => effectiveStates[offer.id]?.status === "loading",
  ).length;
  const errorCount = scenario.offers.filter(
    (offer) => effectiveStates[offer.id]?.status === "error",
  ).length;
  const successCount = scenario.offers.filter(
    (offer) => effectiveStates[offer.id]?.status === "success",
  ).length;

  const comparisonItems = useMemo(() => {
    const successful: OfferResult[] = scenario.offers.flatMap((offer) => {
      const state = effectiveStates[offer.id];
      return state?.status === "success"
        ? [{ offer, plan: state.plan }]
        : [];
    });
    return compareResults(successful);
  }, [effectiveStates, scenario.offers]);

  const itemsById = useMemo(
    () => new Map(comparisonItems.map((item) => [item.offer.id, item])),
    [comparisonItems],
  );
  const insights = useMemo(
    () => buildInsights(comparisonItems),
    [comparisonItems],
  );

  const profile = scenario.profile;
  const stateName =
    US_STATES.find(([code]) => code === profile.homeState)?.[1] ??
    profile.homeState;
  const yearlyContribution =
    profile.parentContribution + profile.studentContribution;

  const statusTone =
    loadingCount > 0 ? "is-loading" : errorCount > 0 ? "is-warning" : "is-ready";

  return (
    <motion.div
      className="compare-content"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <section className="compare-top">
        <video
          className="compare-top-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/backgrounds/earth-horizon-poster.jpg"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src="/backgrounds/earth-horizon.mp4" type="video/mp4" />
        </video>
        <div className="compare-heading">
          <span className="compare-hero-kicker">Offer comparison</span>
          <h1>
            {scenario.offers.length === 1
              ? "Your offer, turned into a real plan."
              : `${scenario.offers.length} offers, one clear picture.`}
          </h1>
          <p className="compare-sub">
            Built for a student from {stateName} with{" "}
            {formatCurrency(profile.familyIncome)} in household income and{" "}
            {formatCurrency(yearlyContribution)} in yearly contributions.
          </p>
        </div>
        <div className="compare-actions">
          <button
            type="button"
            className="btn btn-small btn-secondary"
            onClick={onEditProfile}
          >
            Edit plan
          </button>
          <button
            type="button"
            className="btn btn-small btn-secondary"
            onClick={onShare}
          >
            {shareCopied ? "Copied" : "Share"}
          </button>
          <button
            type="button"
            className="btn btn-small btn-secondary"
            onClick={onDownloadPdf}
            disabled={loadingCount > 0 || successCount === 0}
          >
            Download PDF
          </button>
          <button
            type="button"
            className="btn btn-small btn-primary"
            onClick={onReset}
          >
            New
          </button>
        </div>
      </section>

      <section className="compare-overview" aria-label="Student profile and plan status">
        <div className="profile-panel">
          <div className="profile-panel-head">
            <div>
              <span className="panel-label">Student profile</span>
              <h2>{stateName} student</h2>
            </div>
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={onEditProfile}
            >
              Edit profile
            </button>
          </div>
          <dl className="profile-chip-grid">
            <div>
              <dt>Home state</dt>
              <dd>{stateName}</dd>
            </div>
            <div>
              <dt>Household income</dt>
              <dd>{formatCurrency(profile.familyIncome)}</dd>
            </div>
            <div>
              <dt>Family pays / yr</dt>
              <dd>{formatCurrency(profile.parentContribution)}</dd>
            </div>
            <div>
              <dt>Student pays / yr</dt>
              <dd>{formatCurrency(profile.studentContribution)}</dd>
            </div>
          </dl>
        </div>

        <div className={`status-pill ${statusTone}`} role="status" aria-live="polite">
          {loadingCount > 0 ? (
            <span>
              GradBuddy is solving {loadingCount} of {scenario.offers.length}{" "}
              plan{scenario.offers.length === 1 ? "" : "s"}...
            </span>
          ) : errorCount > 0 ? (
            <span>
              {successCount} plan{successCount === 1 ? "" : "s"} ready.{" "}
              {errorCount} need attention.
            </span>
          ) : (
            <span>
              All {scenario.offers.length} plan
              {scenario.offers.length === 1 ? "" : "s"} updated with GradBuddy.
            </span>
          )}
        </div>
      </section>

      {comparisonItems.length >= 2 ? (
        <MetricChart items={comparisonItems} />
      ) : null}

      <InsightCards insights={insights} />

      <section className="offers-section" aria-labelledby="offers-title">
        <div className="section-heading-row">
          <div>
            <span className="panel-label">Offer by offer</span>
            <h2 id="offers-title">The details behind each number</h2>
          </div>
          <p className="section-heading-note">
            Every card opens the exact signed plan on GradBuddy. Expand a card
            to see the year-by-year estimate.
          </p>
        </div>
        <div
          className={`offer-grid offer-grid-${Math.min(
            scenario.offers.length,
            4,
          )} ${
            scenario.offers.length === 1 ? "offer-grid-single" : ""
          }`}
        >
          {scenario.offers.map((offer, index) => {
            const state = effectiveStates[offer.id];
            const item = itemsById.get(offer.id);
            return (
              <motion.div
                key={offer.id}
                className="offer-grid-motion"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <OfferCard
                  offer={offer}
                  state={state}
                  item={state?.status === "success" ? item : undefined}
                  onEdit={() => onEditOffer(offer.id)}
                  onRetry={onRetry}
                />
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="next-steps-section" aria-labelledby="next-title">
        <div className="section-heading-row">
          <div>
            <span className="panel-label">Before you commit</span>
            <h2 id="next-title">Turn the comparison into a conversation</h2>
          </div>
        </div>
        <div className="next-grid">
          <article className="next-card">
            <h3>Confirm renewal rules</h3>
            <p>
              Ask whether each grant renews for all four years and what GPA,
              income, or enrollment rules apply after year one.
            </p>
          </article>
          <article className="next-card">
            <h3>Compare net price, not sticker price</h3>
            <p>
              A private college with a large grant can cost less than a public
              option. Check that the aid letter matches the estimate here.
            </p>
          </article>
          <article className="next-card">
            <h3>Use the signed plan when you call</h3>
            <p>
              Open the GradBuddy link for the offer you are discussing, so a
              counselor or financial aid office can see the exact math.
            </p>
          </article>
        </div>
        <div className="method-note">
          <strong>About these estimates:</strong> AidAtlas sends your profile to
          the GradBuddy Plan API for each offer. GradBuddy estimates costs,
          aid, and salary, solves the loan plan, and signs a share link.
          AidAtlas turns up to four results into this side-by-side view.
          Estimates are not official financial aid offers.{" "}
          <Link href="/how-it-works">Learn how the numbers work</Link>.
        </div>
      </section>
    </motion.div>
  );
}
