"use client";

import { useMemo } from "react";
import {
  BookOpen,
  Check,
  CircleAlert,
  Info,
  LoaderCircle,
  Pencil,
  Plus,
  Printer,
  Scale,
  Share2,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { offerRequestKey } from "@/lib/client";
import { buildInsights, compareResults, type OfferResult } from "@/lib/compare";
import { formatCurrency } from "@/lib/format";
import { US_STATES } from "@/lib/schemas";
import type { Scenario } from "@/lib/types";
import type { OfferResultState } from "@/lib/result-state";
import { BrandLink } from "./AtlasMark";
import { Footer } from "./Footer";
import { InsightCards } from "./InsightCards";
import { MetricChart } from "./MetricChart";
import { OfferCard } from "./OfferCard";

export function ComparisonView({
  scenario,
  states,
  onEditProfile,
  onEditOffer,
  onShare,
  onPrint,
  onReset,
  onRetry,
}: {
  scenario: Scenario;
  states: Record<string, OfferResultState>;
  onEditProfile: () => void;
  onEditOffer: (offerId: string) => void;
  onShare: () => void;
  onPrint: () => void;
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

  return (
    <div className="results-page">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-brand">
            <BrandLink />
            <span className="header-divider" aria-hidden="true" />
            <span className="header-context">Offer comparison</span>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={onEditProfile}
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              Edit plan
            </button>
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={onShare}
            >
              <Share2 size={15} aria-hidden="true" />
              Share
            </button>
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={onPrint}
            >
              <Printer size={15} aria-hidden="true" />
              Print
            </button>
            <button
              type="button"
              className="btn btn-small btn-ink"
              onClick={onReset}
            >
              <Plus size={15} aria-hidden="true" />
              New
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="results-main">
        <section className="results-hero">
          <div className="results-hero-copy">
            <p className="eyebrow-pill eyebrow-pill-soft">
              <Sparkles size={14} aria-hidden="true" />
              Your comparison
            </p>
            <h1>
              {scenario.offers.length === 1
                ? "Your offer, turned into a real plan."
                : `${scenario.offers.length} offers, one clear picture.`}
            </h1>
            <p className="hero-lede results-lede">
              Built for a student from {stateName} with{" "}
              {formatCurrency(profile.familyIncome)} in household income and{" "}
              {formatCurrency(yearlyContribution)} in yearly contributions.
            </p>
          </div>

          <div className="profile-card">
            <div className="profile-card-head">
              <div>
                <p className="eyebrow">Student profile</p>
                <h2>{stateName} student</h2>
              </div>
              <button
                type="button"
                className="btn btn-small btn-ghost"
                onClick={onEditProfile}
              >
                <Pencil size={13} aria-hidden="true" />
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
        </section>

        <div
          className={`results-status ${
            loadingCount > 0
              ? "is-loading"
              : errorCount > 0
                ? "is-warning"
                : "is-ready"
          }`}
          role="status"
          aria-live="polite"
        >
          {loadingCount > 0 ? (
            <>
              <LoaderCircle className="spin" size={17} aria-hidden="true" />
              <span>
                GradBuddy is solving {loadingCount} of {scenario.offers.length}{" "}
                plan{scenario.offers.length === 1 ? "" : "s"}...
              </span>
              <span className="status-note">
                Each plan usually takes a few seconds.
              </span>
            </>
          ) : errorCount > 0 ? (
            <>
              <CircleAlert size={17} aria-hidden="true" />
              <span>
                {successCount} plan{successCount === 1 ? "" : "s"} ready.{" "}
                {errorCount} need attention.
              </span>
            </>
          ) : (
            <>
              <Check size={17} aria-hidden="true" />
              <span>
                All {scenario.offers.length} plan
                {scenario.offers.length === 1 ? "" : "s"} updated with
                GradBuddy. Estimates are ready to compare.
              </span>
            </>
          )}
        </div>

        {comparisonItems.length >= 2 ? (
          <MetricChart items={comparisonItems} />
        ) : null}

        <InsightCards insights={insights} />

        <section className="offers-section" aria-labelledby="offers-title">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Offer by offer</p>
              <h2 id="offers-title">The details behind each number</h2>
            </div>
            <p className="section-heading-note">
              Every card opens the exact signed plan on GradBuddy. Expand a card
              to see the year-by-year estimate.
            </p>
          </div>
          <div
            className={`offer-grid ${
              scenario.offers.length === 1 ? "offer-grid-single" : ""
            }`}
          >
            {scenario.offers.map((offer) => {
              const state = effectiveStates[offer.id];
              const item = itemsById.get(offer.id);
              return (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  state={state}
                  item={state?.status === "success" ? item : undefined}
                  onEdit={() => onEditOffer(offer.id)}
                  onRetry={onRetry}
                />
              );
            })}
          </div>
        </section>

        <section className="next-steps-section" aria-labelledby="next-title">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Before you commit</p>
              <h2 id="next-title">Turn the comparison into a conversation</h2>
            </div>
          </div>
          <div className="next-grid">
            <article className="next-card">
              <span className="next-icon">
                <BookOpen size={19} aria-hidden="true" />
              </span>
              <h3>Confirm renewal rules</h3>
              <p>
                Ask whether each grant renews for all four years and what GPA,
                income, or enrollment rules apply after year one.
              </p>
            </article>
            <article className="next-card">
              <span className="next-icon next-icon-clay">
                <Scale size={19} aria-hidden="true" />
              </span>
              <h3>Compare net price, not sticker price</h3>
              <p>
                A private college with a large grant can cost less than a public
                option. Check that the aid letter matches the estimate here.
              </p>
            </article>
            <article className="next-card">
              <span className="next-icon next-icon-gold">
                <Info size={19} aria-hidden="true" />
              </span>
              <h3>Use the signed plan when you call</h3>
              <p>
                Open the GradBuddy link for the offer you are discussing, so a
                counselor or financial aid office can see the exact math.
              </p>
            </article>
          </div>
          <div className="method-note">
            <strong>How AidAtlas works:</strong> AidAtlas sends your profile to
            the GradBuddy Plan API for each offer. GradBuddy estimates costs,
            aid, and salary, solves the loan plan, and signs a share link.
            AidAtlas turns up to four results into this side-by-side view.
            Estimates are not official financial aid offers.
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
