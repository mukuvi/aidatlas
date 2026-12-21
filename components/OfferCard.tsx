"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  ChevronDown,
  CircleAlert,
  LoaderCircle,
  MapPin,
  Pencil,
  RefreshCw,
} from "lucide-react";
import type { ComparisonItem, PlanMetrics } from "@/lib/compare";
import { formatCurrency } from "@/lib/format";
import { DEGREE_LABELS, HOUSING_OPTIONS } from "@/lib/schemas";
import type { OfferInput } from "@/lib/types";
import type { OfferResultState } from "@/lib/result-state";
import { AnimatedNumber } from "./AnimatedNumber";

function housingLabel(value: OfferInput["housing"]): string {
  return (
    HOUSING_OPTIONS.find((option) => option.value === value)?.label ?? value
  );
}

function salarySourceLabel(source?: string): string {
  switch (source) {
    case "school_major":
      return "this school's graduates in this major";
    case "school_major_modeled":
      return "a model of this school's graduates in this major";
    case "school_equivalent_major":
      return "a similar major at this school";
    case "national_major":
      return "national graduates in this major";
    case "school_all_majors":
      return "this school's graduates across majors";
    case "provided":
    case "user_entered":
      return "your input";
    default:
      return "a broad national estimate";
  }
}

function locationLine(offer: OfferInput): string {
  return [offer.college.city, offer.college.state].filter(Boolean).join(", ");
}

function CardHeader({
  offer,
  badges,
  kind,
}: {
  offer: OfferInput;
  badges?: ComparisonItem["badges"];
  kind?: PlanMetrics["kind"];
}) {
  const allBadges = badges ?? [];
  return (
    <header className="offer-card-head">
      {allBadges.length > 0 || kind === "no-plan" || kind === "no-loans" ? (
        <div className="offer-badges">
          {allBadges.map((badge) => (
            <span className={`badge badge-${badge.id}`} key={badge.id}>
              {badge.label}
            </span>
          ))}
          {kind === "no-plan" ? (
            <span className="badge badge-warning">Needs attention</span>
          ) : null}
          {kind === "no-loans" ? (
            <span className="badge badge-success">No loans needed</span>
          ) : null}
        </div>
      ) : null}
      <h3>{offer.college.name}</h3>
      <p className="offer-location">
        <MapPin size={14} aria-hidden="true" />
        {locationLine(offer)}
        {offer.college.sector
          ? ` · ${offer.college.sector === "public" ? "Public" : "Private"}`
          : ""}
      </p>
      <div className="offer-meta-tags">
        <span>{offer.major.name}</span>
        <span>{DEGREE_LABELS[offer.degreeType] ?? offer.degreeType}</span>
        <span>{housingLabel(offer.housing)}</span>
        {offer.scholarships.length > 0 ? (
          <span>
            {offer.scholarships.length} outside award
            {offer.scholarships.length === 1 ? "" : "s"}
          </span>
        ) : null}
      </div>
    </header>
  );
}

export function OfferCard({
  offer,
  state,
  item,
  onEdit,
  onRetry,
}: {
  offer: OfferInput;
  state: OfferResultState;
  item?: ComparisonItem;
  onEdit: () => void;
  onRetry: () => void;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsId = useId();

  if (state.status === "loading") {
    return (
      <article
        className="offer-card offer-card-loading"
        aria-busy="true"
        data-testid={`offer-card-${offer.id}`}
      >
        <CardHeader offer={offer} />
        <div className="loading-pill">
          <LoaderCircle className="spin" size={15} aria-hidden="true" />
          Building plan with GradBuddy
        </div>
        <div className="skeleton skeleton-main" />
        <div className="skeleton-grid">
          <div className="skeleton" />
          <div className="skeleton" />
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
        <p className="loading-copy">
          Estimating costs, aid, and salary, then solving the loan plan for this
          offer.
        </p>
      </article>
    );
  }

  if (state.status === "error" || !item) {
    const message =
      state.status === "error"
        ? state.error
        : "This plan did not return a result.";
    return (
      <article
        className="offer-card offer-card-error"
        data-testid={`offer-card-${offer.id}`}
      >
        <CardHeader offer={offer} />
        <div className="offer-error" role="alert">
          <CircleAlert size={20} aria-hidden="true" />
          <div>
            <strong>Could not build this plan</strong>
            <p>{message}</p>
          </div>
        </div>
        <p className="offer-error-note">
          Your other offers are still safe to compare. Try this plan again, or
          adjust the profile or offer details.
        </p>
        <div className="offer-card-actions secondary-actions">
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </button>
          <button type="button" className="btn btn-ghost" onClick={onEdit}>
            <Pencil size={14} aria-hidden="true" />
            Edit offer
          </button>
        </div>
      </article>
    );
  }

  const { plan, metrics, badges } = item;
  const collegeYears = plan.headline?.breakdown?.college_years ?? [];
  const noPlan = metrics.kind === "no-plan";
  const noLoans = metrics.kind === "no-loans";

  return (
    <article
      className={`offer-card offer-card-${metrics.kind}`}
      data-testid={`offer-card-${offer.id}`}
    >
      <CardHeader offer={offer} badges={badges} kind={metrics.kind} />

      {noPlan ? (
        <div className="plan-banner plan-banner-warning">
          <CircleAlert size={19} aria-hidden="true" />
          <div>
            <strong>{plan.explanation.title}</strong>
            <p>{plan.explanation.lead}</p>
          </div>
        </div>
      ) : null}

      {noLoans ? (
        <div className="plan-banner plan-banner-success">
          <BadgeCheck size={19} aria-hidden="true" />
          <div>
            <strong>{plan.explanation.title}</strong>
            <p>{plan.explanation.lead}</p>
          </div>
        </div>
      ) : null}

      {noPlan ? (
        <div className="offer-main offer-main-warning">
          <span>Monthly budget gap</span>
          <strong>
            {metrics.monthlyGap !== null ? (
              <AnimatedNumber
                value={metrics.monthlyGap}
                prefix="$"
                suffix="/mo"
              />
            ) : (
              "No workable plan"
            )}
          </strong>
          <em>
            {metrics.monthlyGap !== null
              ? "More than GradBuddy's suggested payment budget"
              : "See the fixes GradBuddy suggests below"}
          </em>
        </div>
      ) : (
        <div className="offer-main">
          <span>Total borrowed</span>
          <strong>
            <AnimatedNumber value={metrics.borrowed} prefix="$" />
          </strong>
          <em>
            {noLoans
              ? "Aid and contributions cover the full cost"
              : `Across ${plan.headline?.college_years ?? 4} years of college`}
          </em>
        </div>
      )}

      <dl className="offer-metrics">
        {noPlan ? (
          <>
            <div>
              <dt>Aid and scholarships / yr</dt>
              <dd>
                <AnimatedNumber value={metrics.aidPerYear} prefix="$" />
              </dd>
            </div>
            <div>
              <dt>Net price / yr</dt>
              <dd>
                <AnimatedNumber value={metrics.netPricePerYear} prefix="$" />
              </dd>
            </div>
            <div>
              <dt>Cost of attendance / yr</dt>
              <dd>
                <AnimatedNumber value={metrics.costPerYear} prefix="$" />
              </dd>
            </div>
            <div>
              <dt>Starting salary estimate</dt>
              <dd>
                <AnimatedNumber value={metrics.startingSalary} prefix="$" />
              </dd>
            </div>
          </>
        ) : (
          <>
            <div>
              <dt>Lowest fixed / mo</dt>
              <dd>
                <AnimatedNumber
                  value={metrics.lowestMonthlyPayment}
                  prefix="$"
                  suffix="/mo"
                />
              </dd>
            </div>
            <div>
              <dt>Total repaid</dt>
              <dd>
                <AnimatedNumber value={metrics.totalRepaid} prefix="$" />
              </dd>
            </div>
            <div>
              <dt>Aid and scholarships / yr</dt>
              <dd>
                <AnimatedNumber value={metrics.aidPerYear} prefix="$" />
              </dd>
            </div>
            <div>
              <dt>Debt-free by</dt>
              <dd>
                {noLoans
                  ? "No loans"
                  : metrics.debtFreeYear
                    ? String(metrics.debtFreeYear)
                    : "See plan"}
              </dd>
            </div>
          </>
        )}
      </dl>

      {noPlan ? (
        <p className="offer-lead">
          {plan.explanation.reason ?? plan.explanation.lead}
        </p>
      ) : !noLoans ? (
        <p className="offer-lead">{plan.explanation.lead}</p>
      ) : null}

      <a
        className="btn btn-primary btn-block offer-link-button"
        href={plan.link.url}
        target="_blank"
        rel="noreferrer"
      >
        Open GradBuddy plan
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>

      <div className="offer-card-actions">
        <button
          type="button"
          className="btn btn-ghost btn-small"
          aria-expanded={detailsOpen}
          aria-controls={detailsId}
          onClick={() => setDetailsOpen((open) => !open)}
        >
          <ChevronDown
            size={15}
            aria-hidden="true"
            className={detailsOpen ? "chevron-open" : ""}
          />
          {detailsOpen ? "Hide details" : "Why this plan?"}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-small"
          onClick={onEdit}
        >
          <Pencil size={14} aria-hidden="true" />
          Edit offer
        </button>
      </div>

      <AnimatePresence initial={false}>
        {detailsOpen ? (
          <motion.div
            className="offer-details"
            id={detailsId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {plan.explanation.details?.length > 0 ? (
              <div className="detail-block">
                <h4>From GradBuddy</h4>
                <ul className="detail-list">
                  {plan.explanation.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {noPlan && plan.explanation.fixes?.length ? (
              <div className="detail-block">
                <h4>Ways to close the gap</h4>
                <ul className="fix-list">
                  {plan.explanation.fixes.map((fix) => (
                    <li key={fix.key}>
                      <strong>{fix.title}</strong>
                      <p>{fix.body}</p>
                      {fix.amount ? (
                        <span className="fix-amount">{fix.amount}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {collegeYears.length > 0 ? (
              <div className="detail-block">
                <h4>Year by year</h4>
                <div className="table-scroll">
                  <table className="data-table data-table-compact">
                    <caption className="sr-only">
                      Estimated yearly costs for {offer.college.name}
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Year</th>
                        <th scope="col">Cost</th>
                        <th scope="col">Aid</th>
                        <th scope="col">Net price</th>
                        <th scope="col">Borrowed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {collegeYears.map((year, index) => (
                        <tr key={index}>
                          <th scope="row">{index + 1}</th>
                          <td>{formatCurrency(year.cost)}</td>
                          <td>{formatCurrency(year.grants)}</td>
                          <td>{formatCurrency(year.price)}</td>
                          <td>{formatCurrency(year.borrowed)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            <div className="detail-block">
              <h4>How this was estimated</h4>
              <ul className="source-list">
                {plan.defaults?.salary ? (
                  <li>
                    Estimated first-year salary:{" "}
                    <strong>{formatCurrency(plan.defaults.salary.amount)}</strong>,
                    based on {salarySourceLabel(plan.defaults.salary.basis?.source)}.
                  </li>
                ) : null}
                {plan.defaults?.aid ? (
                  <li>
                    Estimated grants and scholarships:{" "}
                    <strong>{formatCurrency(plan.defaults.aid.grants)}</strong>{" "}
                    for year one. This is an estimate based on household income.
                  </li>
                ) : null}
                {plan.defaults?.costs ? (
                  <li>
                    Estimated first-year cost of attendance:{" "}
                    <strong>{formatCurrency(plan.defaults.costs.total)}</strong>,
                    including tuition, housing, food, books, and personal costs.
                  </li>
                ) : null}
                {plan.defaults?.notes?.map((note) => (
                  <li key={note}>{note}</li>
                ))}
                {plan.link.note ? <li>{plan.link.note}</li> : null}
              </ul>
            </div>

            <p className="detail-disclaimer">
              Estimates only, not an official financial aid offer. Confirm
              costs, aid, and loan terms with the college&apos;s financial aid
              office.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  );
}
