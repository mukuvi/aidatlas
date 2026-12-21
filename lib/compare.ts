import type { OfferInput, PlanAnswer } from "./types";
import { formatCurrency, formatMonthly, formatPercent } from "./format";

export interface PlanMetrics {
  kind: "plan" | "no-loans" | "no-plan";
  feasible: boolean;
  borrowed: number | null;
  totalRepaid: number | null;
  aidPerYear: number | null;
  netPricePerYear: number | null;
  costPerYear: number | null;
  lowestMonthlyPayment: number | null;
  recommendedMonthlyPayment: number | null;
  repaymentMonths: number | null;
  debtFreeYear: number | null;
  savingsVsMinimum: number | null;
  minimumTotalCost: number | null;
  estimatedGrants: number | null;
  startingSalary: number | null;
  incomeSharePct: number | null;
  monthlyGap: number | null;
}

export interface OfferResult {
  offer: OfferInput;
  plan: PlanAnswer;
}

export interface ComparisonItem extends OfferResult {
  metrics: PlanMetrics;
  badges: Badge[];
}

export interface Badge {
  id: "lowest-borrowing" | "lowest-monthly" | "fastest-payoff" | "most-aid";
  label: string;
}

export interface Insight {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  tone: "positive" | "neutral" | "warning";
}

export function parseDebtFreeYear(plan: PlanAnswer): number | null {
  const haystack = [
    plan.explanation?.title ?? "",
    plan.explanation?.lead ?? "",
    ...(plan.explanation?.details ?? []),
  ].join(" ");
  const match = haystack.match(/(?:Debt-free by|paid off in)\s+(\d{4})/i);
  return match ? Number(match[1]) : null;
}

function firstCollegeYear(plan: PlanAnswer) {
  return plan.headline?.breakdown?.college_years?.[0] ?? null;
}

export function extractMetrics(plan: PlanAnswer): PlanMetrics {
  const kind = plan.explanation?.kind ?? "no-plan";
  const feasible = kind !== "no-plan";
  const firstYear = firstCollegeYear(plan);
  const result = plan.result;
  const minimum = plan.minimum;
  const lowestFixed = plan.lowest_fixed_payment ?? null;

  const aidPerYear =
    firstYear?.grants ??
    plan.defaults?.aid?.grants ??
    plan.person?.scholarships?.reduce((sum, row) => sum + row.amount, 0) ??
    null;

  const costPerYear =
    firstYear?.cost ??
    plan.defaults?.costs?.total ??
    (plan.defaults?.costs
      ? plan.defaults.costs.tuition +
        plan.defaults.costs.room_and_board +
        plan.defaults.costs.other_expenses
      : null);

  const netPricePerYear =
    firstYear?.price ??
    (costPerYear !== null && aidPerYear !== null
      ? Math.max(0, costPerYear - aidPerYear)
      : null);

  const borrowed = feasible ? (result.total_borrowed ?? 0) : null;
  const totalRepaid = feasible ? (result.total_cost ?? 0) : null;

  const savingsVsMinimum =
    feasible &&
    typeof minimum?.total_cost === "number" &&
    typeof result?.total_cost === "number"
      ? Math.max(0, minimum.total_cost - result.total_cost)
      : null;

  const minimumTotalCost =
    typeof minimum?.total_cost === "number" && minimum.total_cost > 0
      ? minimum.total_cost
      : null;

  const lowestMonthlyPayment = feasible
    ? kind === "no-loans"
      ? 0
      : (lowestFixed?.monthly_payment ?? null)
    : null;

  const recommendedMonthlyPayment = feasible
    ? kind === "no-loans"
      ? 0
      : (plan.headline?.monthly_payment ?? null)
    : null;

  const repaymentMonths = feasible
    ? kind === "no-loans"
      ? 0
      : (plan.headline?.repayment_months ?? null)
    : null;

  const monthlyGap =
    kind === "no-plan" &&
    plan.explanation?.gap?.kind === "monthly" &&
    typeof plan.explanation.gap.gap === "number"
      ? plan.explanation.gap.gap
      : null;

  return {
    kind,
    feasible,
    borrowed,
    totalRepaid,
    aidPerYear,
    netPricePerYear,
    costPerYear,
    lowestMonthlyPayment,
    recommendedMonthlyPayment,
    repaymentMonths,
    debtFreeYear: feasible ? parseDebtFreeYear(plan) : null,
    savingsVsMinimum,
    minimumTotalCost,
    estimatedGrants: plan.defaults?.aid?.grants ?? null,
    startingSalary:
      plan.defaults?.salary?.amount ??
      plan.person?.starting_income ??
      plan.result?.first_year_income ??
      null,
    incomeSharePct: plan.headline?.income_share_pct ?? null,
    monthlyGap,
  };
}

export function compareResults(results: OfferResult[]): ComparisonItem[] {
  const metricsById = new Map<string, PlanMetrics>();
  results.forEach(({ offer, plan }) => {
    metricsById.set(offer.id, extractMetrics(plan));
  });

  let lowestBorrowing: number | null = null;
  let lowestMonthly: number | null = null;
  let fastestPayoff: number | null = null;
  let mostAid: number | null = null;

  for (const metrics of metricsById.values()) {
    if (metrics.feasible) {
      if (metrics.borrowed !== null) {
        lowestBorrowing =
          lowestBorrowing === null
            ? metrics.borrowed
            : Math.min(lowestBorrowing, metrics.borrowed);
      }
      if (metrics.lowestMonthlyPayment !== null) {
        lowestMonthly =
          lowestMonthly === null
            ? metrics.lowestMonthlyPayment
            : Math.min(lowestMonthly, metrics.lowestMonthlyPayment);
      }
      if (metrics.repaymentMonths !== null) {
        fastestPayoff =
          fastestPayoff === null
            ? metrics.repaymentMonths
            : Math.min(fastestPayoff, metrics.repaymentMonths);
      }
    }
    if (metrics.aidPerYear !== null) {
      mostAid =
        mostAid === null ? metrics.aidPerYear : Math.max(mostAid, metrics.aidPerYear);
    }
  }

  return results.map(({ offer, plan }) => {
    const metrics = metricsById.get(offer.id)!;
    const badges: Badge[] = [];
    const multiple = results.length > 1;

    if (multiple) {
      if (
        metrics.feasible &&
        metrics.borrowed !== null &&
        lowestBorrowing !== null &&
        metrics.borrowed === lowestBorrowing
      ) {
        badges.push({ id: "lowest-borrowing", label: "Lowest borrowing" });
      }
      if (
        metrics.feasible &&
        metrics.lowestMonthlyPayment !== null &&
        lowestMonthly !== null &&
        metrics.lowestMonthlyPayment === lowestMonthly
      ) {
        badges.push({ id: "lowest-monthly", label: "Lowest monthly" });
      }
      if (
        metrics.feasible &&
        metrics.repaymentMonths !== null &&
        fastestPayoff !== null &&
        metrics.repaymentMonths === fastestPayoff &&
        metrics.borrowed !== 0
      ) {
        badges.push({ id: "fastest-payoff", label: "Fastest payoff" });
      }
      if (
        metrics.aidPerYear !== null &&
        mostAid !== null &&
        metrics.aidPerYear === mostAid
      ) {
        badges.push({ id: "most-aid", label: "Most aid per year" });
      }
    }

    return { offer, plan, metrics, badges };
  });
}

function collegeLabel(offer: OfferInput): string {
  return offer.college.short_name || offer.college.name;
}

export function buildInsights(items: ComparisonItem[]): Insight[] {
  if (items.length === 0) return [];
  const insights: Insight[] = [];
  const feasible = items.filter((item) => item.metrics.feasible);

  if (feasible.length > 0) {
    const sortedByBorrowing = [...feasible].sort(
      (a, b) => (a.metrics.borrowed ?? Infinity) - (b.metrics.borrowed ?? Infinity),
    );
    const bestBorrowing = sortedByBorrowing[0];
    const worstBorrowing = sortedByBorrowing[sortedByBorrowing.length - 1];
    const spread =
      bestBorrowing.metrics.borrowed !== null &&
      worstBorrowing.metrics.borrowed !== null
        ? worstBorrowing.metrics.borrowed - bestBorrowing.metrics.borrowed
        : 0;

    if (bestBorrowing.metrics.borrowed === 0) {
      insights.push({
        id: "borrowing",
        eyebrow: "Lowest borrowing",
        title: `${collegeLabel(bestBorrowing.offer)} needs no loans`,
        body: "GradBuddy estimates that grants, scholarships and contributions cover the full cost for all four years. Compare the aid letter before you celebrate, then confirm every grant is renewable.",
        tone: "positive",
      });
    } else {
      const spreadText =
        items.length > 1 && spread > 0
          ? ` That is ${formatCurrency(spread)} less than the highest feasible offer.`
          : " This is the smallest loan total among the offers that fit your budget.";
      insights.push({
        id: "borrowing",
        eyebrow: "Lowest borrowing",
        title: `${collegeLabel(bestBorrowing.offer)}: ${formatCurrency(bestBorrowing.metrics.borrowed)} in loans`,
        body: `This offer leaves the least debt of the plans that work.${spreadText}`,
        tone: "positive",
      });
    }

    const sortedByMonthly = [...feasible].sort(
      (a, b) =>
        (a.metrics.lowestMonthlyPayment ?? Infinity) -
        (b.metrics.lowestMonthlyPayment ?? Infinity),
    );
    const bestMonthly = sortedByMonthly[0];
    if (bestMonthly.metrics.lowestMonthlyPayment === 0) {
      insights.push({
        id: "monthly",
        eyebrow: "Lowest monthly",
        title: `${collegeLabel(bestMonthly.offer)}: no loan payment`,
        body: "With no new loans, there is no monthly student loan bill after graduation. Keep room in your budget for books, housing and emergencies.",
        tone: "positive",
      });
    } else if (bestMonthly.metrics.lowestMonthlyPayment !== null) {
      const recommended = bestMonthly.metrics.recommendedMonthlyPayment;
      const year = bestMonthly.metrics.debtFreeYear;
      const recommendation =
        recommended !== null && recommended !== bestMonthly.metrics.lowestMonthlyPayment
          ? ` GradBuddy's suggested payoff is ${formatMonthly(recommended)}${year ? ` and debt-free by ${year}` : ""}.`
          : year
            ? ` GradBuddy's suggested plan is debt-free by ${year}.`
            : "";
      insights.push({
        id: "monthly",
        eyebrow: "Lowest monthly",
        title: `${collegeLabel(bestMonthly.offer)}: ${formatMonthly(bestMonthly.metrics.lowestMonthlyPayment)} at the lowest fixed amount`,
        body: `This is the smallest fixed monthly payment that still pays the loans off among your feasible offers.${recommendation}`,
        tone: "neutral",
      });
    }

    const savingsCandidates = feasible
      .filter(
        (item) =>
          item.metrics.savingsVsMinimum !== null &&
          item.metrics.savingsVsMinimum > 0 &&
          item.metrics.minimumTotalCost !== null,
      )
      .sort(
        (a, b) =>
          (b.metrics.savingsVsMinimum ?? 0) - (a.metrics.savingsVsMinimum ?? 0),
      );
    const saver = savingsCandidates[0];
    if (saver && saver.metrics.savingsVsMinimum !== null) {
      insights.push({
        id: "minimums",
        eyebrow: "Avoid minimum payments",
        title: `Paying minimums at ${collegeLabel(saver.offer)} costs ${formatCurrency(saver.metrics.savingsVsMinimum)} more`,
        body: `Paying only the minimum would total ${formatCurrency(saver.metrics.minimumTotalCost)}. GradBuddy's recommended payoff saves ${formatCurrency(saver.metrics.savingsVsMinimum)} in interest.`,
        tone: "neutral",
      });
    }
  }

  const noPlanItems = items.filter((item) => !item.metrics.feasible);
  if (noPlanItems.length > 0) {
    const item = noPlanItems[0];
    const gap = item.metrics.monthlyGap;
    const gapText =
      gap !== null
        ? ` The monthly payment needed is about ${formatCurrency(gap)} more than GradBuddy's suggested budget.`
        : "";
    insights.push({
      id: "no-plan",
      eyebrow: "Watch the gap",
      title: `${collegeLabel(item.offer)} does not have a workable plan yet`,
      body: `${item.plan.explanation.title}.${gapText} Open the GradBuddy plan to see fixes, or try adding outside scholarships in the offer editor.`,
      tone: "warning",
    });
  } else if (insights.length < 3 && feasible.length > 0) {
    const bestAid = [...feasible].sort(
      (a, b) => (b.metrics.aidPerYear ?? 0) - (a.metrics.aidPerYear ?? 0),
    )[0];
    if (bestAid.metrics.aidPerYear !== null) {
      insights.push({
        id: "aid",
        eyebrow: "Aid changes the math",
        title: `${collegeLabel(bestAid.offer)} offers ${formatCurrency(bestAid.metrics.aidPerYear)} in yearly aid`,
        body: `That is an estimate based on your household income, not a final award letter. If your family's income changes, rerun the comparison. GradBuddy also keeps this plan's payment near ${formatPercent((bestAid.metrics.incomeSharePct ?? 20) / 100)} of the estimated starting salary.`,
        tone: "neutral",
      });
    }
  }

  const warning = insights.find((insight) => insight.id === "no-plan");
  const rest = insights.filter((insight) => insight.id !== "no-plan");
  return warning ? [warning, ...rest.slice(0, 2)] : rest.slice(0, 3);
}

export function repaymentSummary(plan: PlanAnswer): string {
  if (plan.explanation.kind === "no-plan") return "No workable plan yet";
  if (plan.explanation.kind === "no-loans") return "No loans needed";
  return plan.explanation.title;
}

export function offerSubtitle(offer: OfferInput): string {
  const location = [offer.college.city, offer.college.state].filter(Boolean).join(", ");
  const degree = offer.degreeType === "bachelors" ? "Bachelor's" : offer.degreeType === "associates" ? "Associate" : "Master's";
  return [offer.major.name, degree, location].filter(Boolean).join(" · ");
}
