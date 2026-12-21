export type DegreeType = "bachelors" | "associates" | "masters";

export type Housing =
  | "on_campus"
  | "off_campus_with_family"
  | "off_campus_not_with_family";

export interface CollegeSummary {
  unit_id: string;
  name: string;
  short_name?: string;
  alias?: string;
  city?: string;
  state?: string;
  sector?: "public" | "private";
  degrees: DegreeType[];
  default_housing?: Housing;
}

export interface SalaryBasis {
  source?: string;
  data_year?: number | null;
  projected_to_year?: number | null;
  equivalent_major_name?: string;
}

export interface MajorSummary {
  cip_code: string;
  name: string;
  at_school?: boolean;
  pay?: {
    amount: number;
    basis?: SalaryBasis;
  };
}

export interface ScholarshipInput {
  name: string;
  amount: number;
  is_recurring: boolean;
}

export interface OfferInput {
  id: string;
  college: CollegeSummary;
  major: MajorSummary;
  degreeType: DegreeType;
  housing: Housing;
  scholarships: ScholarshipInput[];
}

export interface StudentProfile {
  homeState: string;
  familyIncome: number;
  parentContribution: number;
  studentContribution: number;
}

export interface Scenario {
  version: 1;
  profile: StudentProfile;
  offers: OfferInput[];
}

export interface PlanRequestBody {
  profile: StudentProfile;
  offer: {
    id?: string;
    collegeId: string;
    major: string;
    degreeType: DegreeType;
    housing: Housing;
    scholarships: ScholarshipInput[];
  };
}

export interface WireBorrowing {
  amount: number;
  year: number;
  source: string;
  plan: string;
}

export interface WireResult {
  success: boolean;
  error?: string;
  total_cost: number;
  total_borrowed: number;
  borrowing_strategy?: Record<string, WireBorrowing>;
  monthly_payments?: Record<string, number[]>;
  total_monthly_payments?: number[];
  monthly_balances?: Record<string, number[]>;
  monthly_interest_paid?: Record<string, number[]>;
  federal_repayment_plan?: string;
  minimum_monthly_payment?: number;
  first_year_income?: number;
  minimum_feasible_budget?: number;
  unfunded_amount?: number;
  proven_optimal?: boolean;
}

export interface CollegeYear {
  cost: number;
  tuition: number;
  housing: number;
  other: number;
  grants: number;
  price: number;
  family: number;
  work: number;
  parents: number;
  borrowed: number;
}

export interface PlanHeadline {
  kind: "plan" | "infeasible" | string;
  total_borrowed?: number;
  monthly_payment?: number;
  income_share_pct?: number;
  fixed_monthly?: boolean;
  repayment_months?: number;
  college_years?: number;
  no_new_loans?: boolean;
  borrowed?: {
    borrowed: number;
    borrowed_by_year: number[];
    existing_debt: number;
    loans: { key?: string; name?: string; borrowed: number }[];
  };
  breakdown?: {
    borrowed: number;
    borrowed_by_year: number[];
    existing_debt?: number;
    loans?: { key?: string; name: string; borrowed: number }[];
    college_years?: CollegeYear[];
    interest_before_grad?: number;
    interest_after_grad?: number;
    forgiven?: number;
    repaid?: number;
  };
}

export interface PlanExplanation {
  kind: "plan" | "no-loans" | "no-plan";
  title: string;
  lead: string;
  details: string[];
  reason?: string;
  gap?: {
    kind: "monthly" | "years";
    budget?: number;
    need?: number;
    gap?: number;
    years?: { year: number; amount: number }[];
    total?: number;
  };
  fixes?: { key: string; title: string; body: string; amount?: string }[];
}

export interface PlanDefaults {
  filled: string[];
  college?: {
    id: string;
    name: string;
    state: string;
    sector: "public" | "private";
    matched?: string;
  };
  costs?: {
    tuition: number;
    room_and_board: number;
    other_expenses: number;
    total: number;
    housing?: string;
    default_housing?: string;
    growth_rate?: number;
    years?: number;
  };
  aid?: {
    grants: number;
    free_tuition?: boolean;
    full_cost_of_attendance?: boolean;
    income_basis?: string;
    state?: string;
  };
  salary?: {
    amount: number;
    major?: string;
    cip_code?: string;
    basis?: SalaryBasis;
  };
  notes?: string[];
}

export interface PlanAnswer {
  version: string;
  engine?: string;
  context?: {
    college_id?: string;
    college_name?: string;
    degree_type?: DegreeType;
    cip_code?: string;
    state?: string;
    housing?: Housing;
    free_tuition?: string;
  };
  person?: {
    scholarships?: ScholarshipInput[];
    starting_income?: number;
    tuition?: number;
    room_and_board?: number;
    other_expenses?: number;
    [key: string]: unknown;
  };
  defaults?: PlanDefaults | null;
  payment_limit?: {
    limit_payments_practical?: boolean;
    guideline_share?: number;
    practical_share?: number | null;
    living_state?: string | null;
    living_metro?: string | null;
    applied?: boolean;
  };
  outcome?: {
    kind: "plan" | "no-plan";
    reason?: string;
    problem?: string | null;
    borrowed_if_funded?: {
      borrowed: number;
      borrowed_by_year: number[];
      existing_debt: number;
      loans: { name?: string; borrowed: number }[];
    } | null;
    college_years?: number;
    minimum_feasible_budget?: number | null;
    gap_note?: string | null;
  };
  result: WireResult;
  minimum: WireResult;
  lowest_fixed_payment?: {
    monthly_payment: number;
    share_of_salary: number;
    result: WireResult;
  } | null;
  headline?: PlanHeadline;
  explanation: PlanExplanation;
  link: {
    url: string;
    partner?: { id: string; name: string } | null;
    note?: string;
  };
  solver?: { timed_out?: boolean; exhaustive?: boolean };
}

export interface PlanApiSuccess {
  plan: PlanAnswer;
  meta: {
    calls: number;
    usedEstimatedAid: boolean;
  };
}

export interface PlanApiError {
  error: string;
  field?: string;
  reason?: string;
  retry_after?: number;
  closest?: { value: string; label: string }[] | string[];
  see?: string;
  contact?: string;
}
