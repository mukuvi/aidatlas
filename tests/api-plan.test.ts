// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/plan/route";
import {
  __resetGradBuddyCachesForTests,
  GRADBUDDY_BASE_URL,
} from "@/lib/gradbuddy";
import { __resetRateLimitsForTests } from "@/lib/rate-limit";
import { CARLETON_PLAN, UMN_PLAN } from "./fixtures/plans";

const validBody = {
  profile: {
    homeState: "MN",
    familyIncome: 52000,
    parentContribution: 2500,
    studentContribution: 3000,
  },
  offer: {
    id: "offer-1",
    collegeId: "174066",
    major: "45.06",
    degreeType: "bachelors",
    housing: "on_campus",
    scholarships: [],
  },
};

function makeRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/plan", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "203.0.113.10",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("POST /api/plan", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    __resetRateLimitsForTests();
    __resetGradBuddyCachesForTests();
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("builds one upstream plan request and returns the plan", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(UMN_PLAN));
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.plan.explanation.title).toContain("Borrow $28,752");
    expect(payload.meta).toEqual({ calls: 1, usedEstimatedAid: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${GRADBUDDY_BASE_URL}/v1/plan`);
    expect(init.method).toBe("POST");
    const upstreamBody = JSON.parse(init.body);
    expect(upstreamBody).toEqual({
      person: {
        college: "174066",
        major: "45.06",
        degree_type: "bachelors",
        state: "MN",
        housing: "on_campus",
        family_income: 52000,
        parent_contribution: 2500,
        student_employment_contribution: 3000,
      },
    });
  });

  it("preserves GradBuddy's estimated aid when adding outside scholarships", async () => {
    const firstPlan = {
      ...UMN_PLAN,
      person: {
        ...UMN_PLAN.person,
        scholarships: [
          {
            name: "Estimated Financial Aid & Scholarships",
            amount: 25864,
            is_recurring: true,
          },
        ],
      },
    };
    const secondPlan = {
      ...CARLETON_PLAN,
      explanation: {
        ...CARLETON_PLAN.explanation,
        title: "Borrow $8,752. Repay $9,047 after you graduate. Debt-free by 2032.",
      },
    };
    fetchMock
      .mockResolvedValueOnce(jsonResponse(firstPlan))
      .mockResolvedValueOnce(jsonResponse(secondPlan));

    const response = await POST(
      makeRequest({
        ...validBody,
        offer: {
          ...validBody.offer,
          scholarships: [
            { name: "Rotary Club scholarship", amount: 5000, is_recurring: true },
          ],
        },
      }),
    );
    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.plan.explanation.title).toContain("Borrow $8,752");
    expect(payload.meta).toEqual({ calls: 2, usedEstimatedAid: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const firstBody = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(firstBody.person.scholarships).toBeUndefined();

    const secondBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(secondBody.person.scholarships).toEqual([
      {
        name: "Estimated Financial Aid & Scholarships",
        amount: 25864,
        is_recurring: true,
      },
      { name: "Rotary Club scholarship", amount: 5000, is_recurring: true },
    ]);
    expect(secondBody.person.family_income).toBe(52000);
  });

  it("falls back to defaults aid if the first answer lacks scholarship rows", async () => {
    const firstPlan = {
      ...UMN_PLAN,
      person: { ...UMN_PLAN.person, scholarships: [] },
      defaults: {
        ...UMN_PLAN.defaults!,
        aid: { ...UMN_PLAN.defaults!.aid!, grants: 12000 },
      },
    };
    fetchMock
      .mockResolvedValueOnce(jsonResponse(firstPlan))
      .mockResolvedValueOnce(jsonResponse(UMN_PLAN));

    const response = await POST(
      makeRequest({
        ...validBody,
        offer: {
          ...validBody.offer,
          scholarships: [
            { name: "Local award", amount: 1000, is_recurring: false },
          ],
        },
      }),
    );
    expect(response.status).toBe(200);
    const secondBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(secondBody.person.scholarships[0]).toEqual({
      name: "Estimated Financial Aid & Scholarships",
      amount: 12000,
      is_recurring: true,
    });
  });

  it("returns 400 for invalid input without calling GradBuddy", async () => {
    const response = await POST(
      makeRequest({
        ...validBody,
        offer: { ...validBody.offer, major: "" },
      }),
    );
    expect(response.status).toBe(400);
    const payload = await response.json();
    expect(payload.error).toMatch(/major/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await POST(makeRequest("{not json", { "content-type": "application/json" }));
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/valid JSON/i);
  });

  it("returns 413 for oversized bodies", async () => {
    const response = await POST(makeRequest("x".repeat(17_000)));
    expect(response.status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("forwards upstream solver errors with retry metadata", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          error: "All solvers were busy.",
          reason: "overloaded",
          retry_after: 7,
          contact: "hello@gradbuddy.io",
        },
        503,
        { "retry-after": "7" },
      ),
    );
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(503);
    expect(response.headers.get("retry-after")).toBe("7");
    const payload = await response.json();
    expect(payload).toMatchObject({
      error: "All solvers were busy.",
      reason: "overloaded",
      retry_after: 7,
      contact: "hello@gradbuddy.io",
    });
  });

  it("forwards a 400 field error from GradBuddy", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          error: "Unknown major. Did you mean one of these?",
          field: "major",
          closest: [{ value: "45.06", label: "Economics" }],
          see: "/v1/colleges/174066/majors?degree_type=bachelors",
        },
        400,
      ),
    );
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(400);
    const payload = await response.json();
    expect(payload.field).toBe("major");
    expect(payload.closest).toEqual([{ value: "45.06", label: "Economics" }]);
  });

  it("returns a friendly 504 when GradBuddy times out", async () => {
    fetchMock.mockRejectedValueOnce(
      Object.assign(new Error("timed out"), { name: "TimeoutError" }),
    );
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(504);
    expect((await response.json()).error).toMatch(/took too long/i);
  });

  it("rate limits repeated requests from the same address", async () => {
    fetchMock.mockResolvedValue(jsonResponse(UMN_PLAN));
    let lastStatus = 0;
    for (let i = 0; i < 91; i += 1) {
      const response = await POST(
        makeRequest(validBody, { "x-forwarded-for": "198.51.100.7" }),
      );
      lastStatus = response.status;
      if (lastStatus === 429) {
        expect(response.headers.get("retry-after")).toBeTruthy();
        break;
      }
    }
    expect(lastStatus).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(90);
  });
});
