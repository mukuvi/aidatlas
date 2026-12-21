import type { PlanAnswer } from "@/lib/types";
import type { CollegeSummary, MajorSummary } from "@/lib/types";

interface PlanOptions {
  kind?: "plan" | "no-loans" | "no-plan";
  borrowed?: number;
  repaid?: number;
  minimumCost?: number;
  monthly?: number;
  lowestMonthly?: number | null;
  repaymentMonths?: number | null;
  debtFreeYear?: number | null;
  aid?: number;
  cost?: number;
  startingSalary?: number;
  title?: string;
  lead?: string;
  gap?: number | null;
  collegeName?: string;
  collegeId?: string;
}

export function makePlan(options: PlanOptions = {}): PlanAnswer {
  const kind = options.kind ?? "plan";
  const borrowed = kind === "no-plan" ? 0 : (options.borrowed ?? 28752.32);
  const repaid = kind === "no-plan" ? 0 : (options.repaid ?? 33612.05);
  const minimumCost =
    kind === "no-plan" ? 0 : (options.minimumCost ?? 48988.2);
  const cost = options.cost ?? 37941;
  const aid = options.aid ?? 25864;
  const netPrice = Math.max(0, cost - aid);
  const salary = options.startingSalary ?? 74244;
  const debtFreeYear = options.debtFreeYear ?? 2034;
  const collegeName =
    options.collegeName ?? "University of Minnesota-Twin Cities";
  const collegeId = options.collegeId ?? "174066";
  const monthly = options.monthly ?? 1237.4;
  const lowestMonthly =
    options.lowestMonthly === undefined ? 285 : options.lowestMonthly;
  const months =
    options.repaymentMonths === undefined ? 27 : options.repaymentMonths;
  const gap = options.gap === undefined ? null : options.gap;

  const title =
    options.title ??
    (kind === "plan"
      ? `Borrow $${Math.round(borrowed).toLocaleString("en-US")}. Repay $${Math.round(repaid).toLocaleString("en-US")} after you graduate. Debt-free by ${debtFreeYear}.`
      : kind === "no-loans"
        ? "No loans needed. Aid and contributions cover the full cost."
        : "Paying this back would take more than your budget");

  const lead =
    options.lead ??
    (kind === "plan"
      ? `We suggest you pay ~$${Math.round(monthly).toLocaleString("en-US")} a month, which is more than the ~$${lowestMonthly ?? 0} minimum, and raise it as your pay grows. That saves $${Math.round(minimumCost - repaid).toLocaleString("en-US")}.`
      : kind === "no-loans"
        ? "Your grants, scholarships, and contributions cover every year. Nothing needs to be borrowed."
        : `You would borrow $${borrowed.toLocaleString("en-US")} for college, and paying it back takes more than your budget.`);

  const collegeYears =
    kind === "no-plan"
      ? undefined
      : Array.from({ length: 4 }, (_, index) => ({
          cost: Math.round(cost * (1 + index * 0.033)),
          tuition: Math.round((cost * 0.5) * (1 + index * 0.033)),
          housing: Math.round((cost * 0.4) * (1 + index * 0.033)),
          other: Math.round((cost * 0.1) * (1 + index * 0.033)),
          grants: Math.round(aid * (1 + index * 0.033)),
          price: Math.round(netPrice * (1 + index * 0.033)),
          family: 2500,
          work: 3000,
          parents: 2500,
          borrowed:
            kind === "no-loans" ? 0 : Math.round((borrowed / 4) * (1 + index * 0.06)),
        }));

  return {
    version: "2026.11.09",
    engine: "highs-wasm",
    context: {
      college_id: collegeId,
      college_name: collegeName,
      degree_type: "bachelors",
      cip_code: "45.06",
      state: "MN",
      housing: "on_campus",
    },
    person: {
      starting_income: salary,
      tuition: Math.round(cost * 0.5),
      room_and_board: Math.round(cost * 0.4),
      other_expenses: Math.round(cost * 0.1),
      scholarships: [
        {
          name: "Estimated Financial Aid & Scholarships",
          amount: aid,
          is_recurring: true,
        },
      ],
    },
    defaults: {
      filled: ["starting_income", "tuition", "room_and_board", "other_expenses"],
      college: {
        id: collegeId,
        name: collegeName,
        state: "MN",
        sector: "public",
        matched: "id",
      },
      costs: {
        tuition: Math.round(cost * 0.5),
        room_and_board: Math.round(cost * 0.4),
        other_expenses: Math.round(cost * 0.1),
        total: cost,
        housing: "on_campus",
        growth_rate: 0.033,
        years: 4,
      },
      aid: {
        grants: aid,
        free_tuition: false,
        full_cost_of_attendance: false,
        income_basis: "given",
        state: "MN",
      },
      salary: {
        amount: salary,
        major: "Economics",
        cip_code: "45.06",
        basis: {
          source: "school_major",
          data_year: 2022,
          projected_to_year: 2031,
        },
      },
      notes: [],
    },
    payment_limit: {
      limit_payments_practical: true,
      guideline_share: 0.2,
      practical_share: 0.276,
      living_state: "MN",
      living_metro: "Minneapolis-St. Paul-Bloomington",
      applied: false,
    },
    outcome: { kind: kind === "no-plan" ? "no-plan" : "plan" },
    result: {
      success: kind !== "no-plan",
      total_borrowed: borrowed,
      total_cost: repaid,
      borrowing_strategy: {},
      monthly_payments: {},
      total_monthly_payments: [],
      monthly_balances: {},
      monthly_interest_paid: {},
      federal_repayment_plan: "standard",
    },
    minimum: {
      success: kind !== "no-plan",
      total_borrowed: borrowed,
      total_cost: minimumCost,
      borrowing_strategy: {},
      monthly_payments: {},
      total_monthly_payments: [],
      monthly_balances: {},
      monthly_interest_paid: {},
      federal_repayment_plan: "standard",
    },
    lowest_fixed_payment:
      kind === "no-plan" || lowestMonthly === null
        ? null
        : {
            monthly_payment: lowestMonthly,
            share_of_salary: lowestMonthly > 0 ? (lowestMonthly * 12) / salary : 0,
            result: {
              success: true,
              total_borrowed: borrowed,
              total_cost: minimumCost,
              borrowing_strategy: {},
              monthly_payments: {},
              total_monthly_payments: [],
              monthly_balances: {},
              monthly_interest_paid: {},
            },
          },
    headline:
      kind === "no-plan"
        ? {
            kind: "infeasible",
            borrowed: {
              borrowed: 227202,
              borrowed_by_year: [53800, 55757, 57778, 59867],
              existing_debt: 0,
              loans: [],
            },
            college_years: 4,
          }
        : {
            kind: "plan",
            total_borrowed: borrowed,
            monthly_payment: monthly,
            income_share_pct: 20,
            fixed_monthly: false,
            repayment_months: months ?? 0,
            college_years: 4,
            breakdown: {
              borrowed,
              borrowed_by_year: [6577, 6975, 7387, 7813],
              existing_debt: 0,
              college_years: collegeYears,
              repaid,
            },
          },
    explanation: {
      kind,
      title,
      lead,
      details:
        kind === "plan"
          ? [
              `Paying only the minimum would cost $${Math.round(minimumCost).toLocaleString("en-US")} in total, $${Math.round(minimumCost - repaid).toLocaleString("en-US")} more.`,
            ]
          : kind === "no-plan"
            ? ["This plan does not fit the payment budget."]
            : [],
      reason:
        kind === "no-plan"
          ? "You might have trouble repaying: the minimum payments on these loans are more than your budget."
          : undefined,
      gap:
        kind === "no-plan"
          ? {
              kind: "monthly",
              budget: 1494,
              need: 3620,
              gap: gap ?? 2126,
            }
          : undefined,
      fixes:
        kind === "no-plan"
          ? [
              {
                key: "earn",
                title: "Earn or save while in school",
                body: "A part-time job or new scholarship shrinks what you borrow.",
                amount: "About $31,600 more a year closes the gap.",
              },
              {
                key: "school",
                title: "Same major, different school",
                body: "A school with more grant aid means borrowing less.",
              },
            ]
          : [],
    },
    link: {
      url: `https://uat.gradbuddy.io/undergrad-planner?plan=fixture-${collegeId}&sig=test`,
      partner: null,
      note: "Opens this exact plan on GradBuddy.",
    },
    solver: { timed_out: false, exhaustive: true },
  };
}

export const UMN_PLAN = makePlan();
export const CARLETON_PLAN = makePlan({
  borrowed: 19264.9,
  repaid: 20554.83,
  minimumCost: 26908.8,
  monthly: 1447.58,
  lowestMonthly: 225,
  repaymentMonths: 15,
  debtFreeYear: 2033,
  aid: 89716,
  cost: 99477,
  startingSalary: 86855,
  collegeName: "Carleton College",
  collegeId: "173258",
});
export const MACALESTER_PLAN = makePlan({
  borrowed: 32302.61,
  repaid: 38783.28,
  minimumCost: 56098.2,
  monthly: 1299.39,
  lowestMonthly: 344,
  repaymentMonths: 30,
  debtFreeYear: 2034,
  aid: 83208,
  cost: 96053,
  startingSalary: 77963,
  collegeName: "Macalester College",
  collegeId: "173902",
});
export const NO_PLAN = makePlan({
  kind: "no-plan",
  aid: 7395,
  cost: 66695,
  startingSalary: 89635,
  collegeName: "University of Wisconsin-Madison",
  collegeId: "240444",
  gap: 2126,
});
export const NO_LOANS_PLAN = makePlan({
  kind: "no-loans",
  borrowed: 0,
  repaid: 0,
  minimumCost: 0,
  monthly: 0,
  lowestMonthly: 0,
  repaymentMonths: 0,
  debtFreeYear: null,
  aid: 37941,
  cost: 37941,
  title: "No loans needed. Grants and scholarships cover the full cost.",
  lead: "Your grants, scholarships, and contributions cover every year. Nothing needs to be borrowed.",
});

export const COLLEGES: CollegeSummary[] = [
  {
    unit_id: "174066",
    name: "University of Minnesota-Twin Cities",
    short_name: "Minnesota",
    city: "Minneapolis",
    state: "MN",
    sector: "public",
    degrees: ["bachelors", "masters"],
    default_housing: "on_campus",
  },
  {
    unit_id: "173258",
    name: "Carleton College",
    short_name: "Carleton",
    city: "Northfield",
    state: "MN",
    sector: "private",
    degrees: ["bachelors"],
    default_housing: "on_campus",
  },
  {
    unit_id: "173902",
    name: "Macalester College",
    short_name: "Macalester",
    city: "Saint Paul",
    state: "MN",
    sector: "private",
    degrees: ["bachelors"],
    default_housing: "on_campus",
  },
];

export const ECONOMICS_MAJORS: MajorSummary[] = [
  {
    cip_code: "45.06",
    name: "Economics",
    at_school: true,
    pay: { amount: 74244 },
  },
  {
    cip_code: "52.08",
    name: "Finance and Financial Management Services",
    at_school: true,
    pay: { amount: 90152 },
  },
  {
    cip_code: "11.07",
    name: "Computer Science",
    at_school: true,
    pay: { amount: 108115 },
  },
  {
    cip_code: "42.01",
    name: "Psychology, General",
    at_school: true,
    pay: { amount: 47355 },
  },
];
