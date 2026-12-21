import { describe, expect, it } from "vitest";
import {
  MACALESTER_PLAN,
  NO_LOANS_PLAN,
  NO_PLAN,
  UMN_PLAN,
  CARLETON_PLAN,
} from "./fixtures/plans";
import {
  buildInsights,
  compareResults,
  extractMetrics,
  parseDebtFreeYear,
} from "@/lib/compare";
import { sampleScenario } from "@/lib/sample";

const sampleOffers = sampleScenario().offers;
const [umnOffer, carletonOffer, macalesterOffer] = sampleOffers;

describe("parseDebtFreeYear", () => {
  it("reads the payoff year from the explanation", () => {
    expect(parseDebtFreeYear(UMN_PLAN)).toBe(2034);
    expect(parseDebtFreeYear(CARLETON_PLAN)).toBe(2033);
  });

  it("returns null when there is no loan payoff year", () => {
    expect(parseDebtFreeYear(NO_PLAN)).toBeNull();
    expect(parseDebtFreeYear(NO_LOANS_PLAN)).toBeNull();
  });
});

describe("extractMetrics", () => {
  it("extracts a feasible plan's main numbers", () => {
    const metrics = extractMetrics(UMN_PLAN);
    expect(metrics.kind).toBe("plan");
    expect(metrics.feasible).toBe(true);
    expect(metrics.borrowed).toBeCloseTo(28752.32);
    expect(metrics.totalRepaid).toBeCloseTo(33612.05);
    expect(metrics.lowestMonthlyPayment).toBe(285);
    expect(metrics.recommendedMonthlyPayment).toBeCloseTo(1237.4);
    expect(metrics.repaymentMonths).toBe(27);
    expect(metrics.debtFreeYear).toBe(2034);
    expect(metrics.aidPerYear).toBe(25864);
    expect(metrics.netPricePerYear).toBe(12077);
    expect(metrics.savingsVsMinimum).toBeCloseTo(15376.15);
    expect(metrics.startingSalary).toBe(74244);
  });

  it("handles a no-plan result without showing fake zeros", () => {
    const metrics = extractMetrics(NO_PLAN);
    expect(metrics.kind).toBe("no-plan");
    expect(metrics.feasible).toBe(false);
    expect(metrics.borrowed).toBeNull();
    expect(metrics.totalRepaid).toBeNull();
    expect(metrics.lowestMonthlyPayment).toBeNull();
    expect(metrics.monthlyGap).toBe(2126);
    expect(metrics.aidPerYear).toBe(7395);
    expect(metrics.netPricePerYear).toBe(59300);
  });

  it("handles a no-loans result as a zero-debt feasible plan", () => {
    const metrics = extractMetrics(NO_LOANS_PLAN);
    expect(metrics.kind).toBe("no-loans");
    expect(metrics.feasible).toBe(true);
    expect(metrics.borrowed).toBe(0);
    expect(metrics.totalRepaid).toBe(0);
    expect(metrics.lowestMonthlyPayment).toBe(0);
    expect(metrics.debtFreeYear).toBeNull();
  });
});

describe("compareResults", () => {
  const results = [
    { offer: umnOffer, plan: UMN_PLAN },
    { offer: carletonOffer, plan: CARLETON_PLAN },
    { offer: macalesterOffer, plan: MACALESTER_PLAN },
  ];

  it("awards badges to the best feasible offers", () => {
    const items = compareResults(results);
    const byId = Object.fromEntries(
      items.map((item) => [item.offer.id, item.badges.map((badge) => badge.id)]),
    );
    expect(byId["sample-carleton"]).toEqual([
      "lowest-borrowing",
      "lowest-monthly",
      "fastest-payoff",
      "most-aid",
    ]);
    expect(byId["sample-umn"]).toEqual([]);
    expect(byId["sample-macalester"]).toEqual([]);
  });

  it("does not award comparison badges for a single offer", () => {
    const items = compareResults([{ offer: umnOffer, plan: UMN_PLAN }]);
    expect(items[0].badges).toEqual([]);
  });

  it("awards ties to every tied offer", () => {
    const items = compareResults([
      { offer: umnOffer, plan: UMN_PLAN },
      { offer: carletonOffer, plan: makeTiedPlan() },
    ]);
    expect(items[0].badges.map((badge) => badge.id)).toContain("lowest-borrowing");
    expect(items[1].badges.map((badge) => badge.id)).toContain("lowest-borrowing");
  });
});

function makeTiedPlan() {
  return {
    ...UMN_PLAN,
    explanation: {
      ...UMN_PLAN.explanation,
      title: "Borrow $28,752. Repay $33,612 after you graduate. Debt-free by 2034.",
    },
  };
}

describe("buildInsights", () => {
  it("builds useful side-by-side insights from the sample plans", () => {
    const items = compareResults([
      { offer: umnOffer, plan: UMN_PLAN },
      { offer: carletonOffer, plan: CARLETON_PLAN },
      { offer: macalesterOffer, plan: MACALESTER_PLAN },
    ]);
    const insights = buildInsights(items);
    expect(insights).toHaveLength(3);
    expect(insights[0].title).toContain("Carleton");
    expect(insights[0].title).toContain("$19,265");
    expect(insights[1].title).toContain("$225/mo");
    expect(insights[2].title).toContain("$17,315");
    expect(insights[2].body).toContain("$56,098");
  });

  it("puts a no-plan warning first and caps the list at three", () => {
    const items = compareResults([
      { offer: umnOffer, plan: UMN_PLAN },
      { offer: carletonOffer, plan: CARLETON_PLAN },
      { offer: macalesterOffer, plan: NO_PLAN },
    ]);
    const insights = buildInsights(items);
    expect(insights).toHaveLength(3);
    expect(insights[0].id).toBe("no-plan");
    expect(insights[0].title).toContain("Macalester");
    expect(insights[0].body).toContain("$2,126");
  });

  it("returns no insights for an empty list", () => {
    expect(buildInsights([])).toEqual([]);
  });
});
