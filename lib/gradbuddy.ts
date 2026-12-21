import type {
  CollegeSummary,
  DegreeType,
  MajorSummary,
  PlanAnswer,
  PlanApiSuccess,
  PlanRequestBody,
  ScholarshipInput,
} from "./types";

export const GRADBUDDY_BASE_URL =
  process.env.GRADBUDDY_API_URL?.replace(/\/$/, "") || "https://plan.gradbuddy.io";

const USER_AGENT =
  "AidAtlas/1.0 (Cosmo Hacks 2026; https://github.com/mukuvi/cosmo-hacks-2026)";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 25_000;

export class GradBuddyError extends Error {
  status: number;
  field?: string;
  reason?: string;
  retryAfter?: number;
  closest?: { value: string; label: string }[] | string[];
  see?: string;
  contact?: string;

  constructor(
    message: string,
    options: {
      status: number;
      field?: string;
      reason?: string;
      retryAfter?: number;
      closest?: { value: string; label: string }[] | string[];
      see?: string;
      contact?: string;
    },
  ) {
    super(message);
    this.name = "GradBuddyError";
    this.status = options.status;
    this.field = options.field;
    this.reason = options.reason;
    this.retryAfter = options.retryAfter;
    this.closest = options.closest;
    this.see = options.see;
    this.contact = options.contact;
  }
}

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function errorFromResponse(response: Response, body: unknown): GradBuddyError {
  const record = isRecord(body) ? body : {};
  const message =
    typeof record.error === "string"
      ? record.error
      : `GradBuddy returned an unexpected ${response.status} response.`;
  const retryHeader = response.headers.get("retry-after");
  const retryAfter =
    typeof record.retry_after === "number"
      ? record.retry_after
      : retryHeader && Number.isFinite(Number(retryHeader))
        ? Number(retryHeader)
        : undefined;

  return new GradBuddyError(message, {
    status: response.status,
    field: typeof record.field === "string" ? record.field : undefined,
    reason: typeof record.reason === "string" ? record.reason : undefined,
    retryAfter,
    closest: Array.isArray(record.closest)
      ? (record.closest as { value: string; label: string }[] | string[])
      : undefined,
    see: typeof record.see === "string" ? record.see : undefined,
    contact: typeof record.contact === "string" ? record.contact : undefined,
  });
}

async function gbFetch(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${GRADBUDDY_BASE_URL}${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        accept: "application/json",
        "user-agent": USER_AGENT,
        ...(init.headers ?? {}),
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    throw new GradBuddyError(
      isTimeout
        ? "The GradBuddy plan service took too long to respond. Please try again."
        : "We could not reach the GradBuddy plan service. Please try again.",
      { status: 504 },
    );
  }
}

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

let collegesCache: CacheEntry<CollegeSummary[]> | null = null;
let collegesInFlight: Promise<CollegeSummary[]> | null = null;
const majorsCache = new Map<string, CacheEntry<MajorSummary[]>>();
const majorsInFlight = new Map<string, Promise<MajorSummary[]>>();

export function __resetGradBuddyCachesForTests(): void {
  collegesCache = null;
  collegesInFlight = null;
  majorsCache.clear();
  majorsInFlight.clear();
}

export async function fetchColleges(): Promise<CollegeSummary[]> {
  const now = Date.now();
  if (collegesCache && collegesCache.expiresAt > now) {
    return collegesCache.data;
  }
  if (collegesInFlight) return collegesInFlight;

  collegesInFlight = (async () => {
    const response = await gbFetch("/v1/colleges");
    if (!response.ok) {
      throw errorFromResponse(response, await parseJsonSafely(response));
    }
    const data = await parseJsonSafely(response);
    if (!Array.isArray(data)) {
      throw new GradBuddyError("GradBuddy returned an invalid college list.", {
        status: 502,
      });
    }
    const colleges = data as CollegeSummary[];
    collegesCache = { data: colleges, expiresAt: Date.now() + CACHE_TTL_MS };
    return colleges;
  })();

  try {
    return await collegesInFlight;
  } finally {
    collegesInFlight = null;
  }
}

export async function fetchMajors(
  unitId: string,
  degreeType: DegreeType,
): Promise<MajorSummary[]> {
  const key = `${unitId}:${degreeType}`;
  const now = Date.now();
  const cached = majorsCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }
  const inFlight = majorsInFlight.get(key);
  if (inFlight) return inFlight;

  const promise = (async () => {
    const response = await gbFetch(
      `/v1/colleges/${encodeURIComponent(unitId)}/majors?degree_type=${encodeURIComponent(degreeType)}`,
    );
    if (!response.ok) {
      throw errorFromResponse(response, await parseJsonSafely(response));
    }
    const body = await parseJsonSafely(response);
    if (!isRecord(body) || !Array.isArray(body.majors)) {
      throw new GradBuddyError("GradBuddy returned an invalid major list.", {
        status: 502,
      });
    }
    const majors = body.majors as MajorSummary[];
    majorsCache.set(key, { data: majors, expiresAt: Date.now() + CACHE_TTL_MS });
    return majors;
  })();

  majorsInFlight.set(key, promise);
  try {
    return await promise;
  } finally {
    majorsInFlight.delete(key);
  }
}

export async function createPlan(
  requestBody: { person: Record<string, unknown> },
): Promise<PlanAnswer> {
  const response = await gbFetch("/v1/plan", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(requestBody),
  });

  const body = await parseJsonSafely(response);
  if (!response.ok) {
    throw errorFromResponse(response, body);
  }
  if (!isRecord(body) || !isRecord(body.explanation) || !isRecord(body.result)) {
    throw new GradBuddyError("GradBuddy returned an unexpected plan response.", {
      status: 502,
    });
  }
  return body as unknown as PlanAnswer;
}

function estimatedAidRows(plan: PlanAnswer): ScholarshipInput[] {
  const rows = plan.person?.scholarships ?? [];
  const estimated = rows.filter(
    (row) => row.name === "Estimated Financial Aid & Scholarships",
  );
  if (estimated.length > 0) return estimated;
  const grants = plan.defaults?.aid?.grants;
  if (typeof grants === "number" && grants > 0) {
    return [
      {
        name: "Estimated Financial Aid & Scholarships",
        amount: grants,
        is_recurring: true,
      },
    ];
  }
  return [];
}

export async function buildPlanForOffer(
  input: PlanRequestBody,
): Promise<PlanApiSuccess> {
  const { profile, offer } = input;
  const basePerson: Record<string, unknown> = {
    college: offer.collegeId,
    major: offer.major,
    degree_type: offer.degreeType,
    state: profile.homeState,
    housing: offer.housing,
    family_income: profile.familyIncome,
    parent_contribution: profile.parentContribution,
    student_employment_contribution: profile.studentContribution,
  };

  const firstPlan = await createPlan({ person: basePerson });

  if (offer.scholarships.length === 0) {
    return {
      plan: firstPlan,
      meta: { calls: 1, usedEstimatedAid: false },
    };
  }

  const estimated = estimatedAidRows(firstPlan);
  const mergedScholarships = [...estimated, ...offer.scholarships].slice(0, 20);
  const secondPlan = await createPlan({
    person: {
      ...basePerson,
      scholarships: mergedScholarships,
    },
  });

  return {
    plan: secondPlan,
    meta: { calls: 2, usedEstimatedAid: estimated.length > 0 },
  };
}

export async function fetchGradBuddyHealth(): Promise<{
  ok: boolean;
  version?: string;
  engine?: string;
  link_origin?: string;
}> {
  try {
    const response = await gbFetch("/health");
    const body = await parseJsonSafely(response);
    if (!response.ok || !isRecord(body)) return { ok: false };
    return {
      ok: body.ok === true,
      version: typeof body.version === "string" ? body.version : undefined,
      engine: typeof body.engine === "string" ? body.engine : undefined,
      link_origin:
        typeof body.link_origin === "string" ? body.link_origin : undefined,
    };
  } catch {
    return { ok: false };
  }
}
