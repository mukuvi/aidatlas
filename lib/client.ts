import type {
  CollegeSummary,
  DegreeType,
  MajorSummary,
  PlanAnswer,
  PlanApiError,
  PlanApiSuccess,
  PlanRequestBody,
  Scenario,
  OfferInput,
} from "./types";
import { encodeScenario } from "./share";

export class ApiClientError extends Error {
  status: number;
  payload: PlanApiError;

  constructor(status: number, payload: PlanApiError) {
    super(payload.error || "The request failed.");
    this.name = "ApiClientError";
    this.status = status;
    this.payload = payload;
  }
}

async function readError(response: Response): Promise<ApiClientError> {
  let payload: PlanApiError = {
    error: `Request failed with status ${response.status}.`,
  };
  try {
    const body = (await response.json()) as Partial<PlanApiError>;
    if (typeof body.error === "string" && body.error) {
      payload = { ...body, error: body.error };
    }
  } catch {
    // Keep the fallback message.
  }
  return new ApiClientError(response.status, payload);
}

export function offerRequestKey(
  scenario: Pick<Scenario, "profile">,
  offer: OfferInput,
): string {
  return encodeScenario({
    version: 1,
    profile: scenario.profile,
    offers: [offer],
  });
}

export function planRequestBody(
  scenario: Pick<Scenario, "profile">,
  offer: OfferInput,
): PlanRequestBody {
  return {
    profile: scenario.profile,
    offer: {
      id: offer.id,
      collegeId: offer.college.unit_id,
      major: offer.major.cip_code || offer.major.name,
      degreeType: offer.degreeType,
      housing: offer.housing,
      scholarships: offer.scholarships.map((row) => ({
        name: row.name.trim(),
        amount: row.amount,
        is_recurring: row.is_recurring,
      })),
    },
  };
}

export async function requestPlan(
  scenario: Pick<Scenario, "profile">,
  offer: OfferInput,
  signal?: AbortSignal,
): Promise<PlanApiSuccess> {
  const response = await fetch("/api/plan", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(planRequestBody(scenario, offer)),
    signal,
  });
  if (!response.ok) {
    throw await readError(response);
  }
  return (await response.json()) as PlanApiSuccess;
}

export async function searchColleges(
  query: string,
  state?: string,
  signal?: AbortSignal,
): Promise<{ colleges: CollegeSummary[] }> {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (state) params.set("state", state);
  const response = await fetch(`/api/colleges?${params.toString()}`, {
    signal,
  });
  if (!response.ok) throw await readError(response);
  return (await response.json()) as { colleges: CollegeSummary[] };
}

export async function loadMajors(
  unitId: string,
  degreeType: DegreeType,
  signal?: AbortSignal,
): Promise<{ majors: MajorSummary[] }> {
  const response = await fetch(
    `/api/colleges/${unitId}/majors?degree_type=${degreeType}`,
    { signal },
  );
  if (!response.ok) throw await readError(response);
  return (await response.json()) as { majors: MajorSummary[] };
}

export function makeId(prefix = "offer"): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function planMetricsHint(plan: PlanAnswer): string {
  if (plan.explanation.kind === "no-loans") {
    return "Aid and contributions cover the cost";
  }
  return plan.explanation.title;
}
