// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as getColleges } from "@/app/api/colleges/route";
import { GET as getMajors } from "@/app/api/colleges/[unitId]/majors/route";
import {
  __resetGradBuddyCachesForTests,
  GRADBUDDY_BASE_URL,
} from "@/lib/gradbuddy";
import { __resetRateLimitsForTests } from "@/lib/rate-limit";
import { COLLEGES, ECONOMICS_MAJORS } from "./fixtures/plans";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("college and major lookup routes", () => {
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

  it("returns popular colleges for an empty query", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(COLLEGES));
    const response = await getColleges(
      new Request("http://localhost/api/colleges"),
    );
    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.colleges.map((college: { unit_id: string }) => college.unit_id)).toEqual([
      "174066",
      "173258",
      "173902",
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(`${GRADBUDDY_BASE_URL}/v1/colleges`);
  });

  it("filters and caches college searches", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(COLLEGES));
    const first = await getColleges(
      new Request("http://localhost/api/colleges?q=carleton"),
    );
    expect(first.status).toBe(200);
    const firstPayload = await first.json();
    expect(firstPayload.colleges).toHaveLength(1);
    expect(firstPayload.colleges[0].name).toBe("Carleton College");

    const second = await getColleges(
      new Request("http://localhost/api/colleges?q=minnesota&limit=1"),
    );
    const secondPayload = await second.json();
    expect(secondPayload.colleges[0].name).toBe("University of Minnesota-Twin Cities");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("supports state filtering and returns an empty list for no matches", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(COLLEGES));
    const response = await getColleges(
      new Request("http://localhost/api/colleges?q=carleton&state=WI"),
    );
    const payload = await response.json();
    expect(payload.colleges).toEqual([]);
  });

  it("returns a clean error when the upstream list fails", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: "down" }, 503));
    const response = await getColleges(
      new Request("http://localhost/api/colleges?q=carleton"),
    );
    expect(response.status).toBe(502);
    const payload = await response.json();
    expect(payload.colleges).toEqual([]);
    expect(payload.error).toBeTruthy();
  });

  it("validates college ids and degree types before proxying majors", async () => {
    const badId = await getMajors(
      new Request("http://localhost/api/colleges/abc/majors"),
      { params: Promise.resolve({ unitId: "abc" }) },
    );
    expect(badId.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();

    const badDegree = await getMajors(
      new Request("http://localhost/api/colleges/174066/majors?degree_type=phd"),
      { params: Promise.resolve({ unitId: "174066" }) },
    );
    expect(badDegree.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("loads majors from GradBuddy and caches the response", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ majors: ECONOMICS_MAJORS }));
    const context = { params: Promise.resolve({ unitId: "174066" }) };
    const first = await getMajors(
      new Request(
        "http://localhost/api/colleges/174066/majors?degree_type=bachelors",
      ),
      context,
    );
    expect(first.status).toBe(200);
    const payload = await first.json();
    expect(payload.majors).toHaveLength(4);
    expect(payload.majors[0].name).toBe("Economics");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${GRADBUDDY_BASE_URL}/v1/colleges/174066/majors?degree_type=bachelors`,
    );

    const second = await getMajors(
      new Request(
        "http://localhost/api/colleges/174066/majors?degree_type=bachelors",
      ),
      context,
    );
    expect(second.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
