import { describe, expect, it } from "vitest";
import { planRequestSchema, scenarioSchema } from "@/lib/schemas";
import { decodeScenario, encodeScenario } from "@/lib/share";
import { sampleScenario } from "@/lib/sample";
import { planRequestBody, offerRequestKey } from "@/lib/client";

const validRequest = {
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

describe("planRequestSchema", () => {
  it("accepts a valid plan request", () => {
    const parsed = planRequestSchema.safeParse(validRequest);
    expect(parsed.success).toBe(true);
  });

  it("normalizes a lowercase home state", () => {
    const parsed = planRequestSchema.safeParse({
      ...validRequest,
      profile: { ...validRequest.profile, homeState: "mn" },
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.profile.homeState).toBe("MN");
  });

  it("rejects unknown fields instead of forwarding them", () => {
    const parsed = planRequestSchema.safeParse({
      ...validRequest,
      offer: { ...validRequest.offer, extra: true },
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects negative numbers and bad ids", () => {
    expect(
      planRequestSchema.safeParse({
        ...validRequest,
        profile: { ...validRequest.profile, familyIncome: -1 },
      }).success,
    ).toBe(false);
    expect(
      planRequestSchema.safeParse({
        ...validRequest,
        offer: { ...validRequest.offer, collegeId: "abc" },
      }).success,
    ).toBe(false);
    expect(
      planRequestSchema.safeParse({
        ...validRequest,
        offer: { ...validRequest.offer, major: "" },
      }).success,
    ).toBe(false);
  });

  it("rejects too many scholarships", () => {
    const scholarships = Array.from({ length: 11 }, (_, index) => ({
      name: `Award ${index}`,
      amount: 1000,
      is_recurring: true,
    }));
    expect(
      planRequestSchema.safeParse({
        ...validRequest,
        offer: { ...validRequest.offer, scholarships },
      }).success,
    ).toBe(false);
  });
});

describe("scenarioSchema and share links", () => {
  it("round-trips the sample scenario through a URL-safe string", () => {
    const scenario = sampleScenario();
    const encoded = encodeScenario(scenario);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(encoded.length).toBeLessThan(600);
    expect(decodeScenario(encoded)).toEqual(scenario);
    expect(planRequestSchema.safeParse(planRequestBody(scenario, scenario.offers[0])).success).toBe(true);
  });

  it("finds the sample scenario valid", () => {
    expect(scenarioSchema.safeParse(sampleScenario()).success).toBe(true);
  });

  it("rejects malformed share strings", () => {
    expect(decodeScenario("")).toBeNull();
    expect(decodeScenario("not-valid-json")).toBeNull();
    expect(decodeScenario("a".repeat(40000))).toBeNull();
  });

  it("rejects a scenario with an empty offer list or wrong version", () => {
    const scenario = sampleScenario();
    expect(
      decodeScenario(encodeScenario({ ...scenario, version: 2 as unknown as 1 })),
    ).toBeNull();
    expect(
      decodeScenario(encodeScenario({ ...scenario, offers: [] })),
    ).toBeNull();
  });

  it("rejects scenarios with extra properties", () => {
    const scenario = { ...sampleScenario(), extra: "nope" };
    expect(decodeScenario(encodeScenario(scenario as never))).toBeNull();
  });
});

describe("offerRequestKey", () => {
  it("changes when the profile or scholarship changes", () => {
    const scenario = sampleScenario();
    const offer = scenario.offers[0];
    const base = offerRequestKey(scenario, offer);
    const newIncome = offerRequestKey(
      {
        profile: { ...scenario.profile, familyIncome: 70000 },
      },
      offer,
    );
    const newScholarship = offerRequestKey(scenario, {
      ...offer,
      scholarships: [
        { name: "Local award", amount: 2000, is_recurring: true },
      ],
    });
    expect(base).not.toBe(newIncome);
    expect(base).not.toBe(newScholarship);
  });
});
