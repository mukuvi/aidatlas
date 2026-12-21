import type { Scenario } from "./types";

const UMN = {
  unit_id: "174066",
  name: "University of Minnesota-Twin Cities",
  short_name: "Minnesota",
  alias: "",
  city: "Minneapolis",
  state: "MN",
  sector: "public" as const,
  degrees: ["bachelors", "masters"] as const,
  default_housing: "on_campus" as const,
};

const CARLETON = {
  unit_id: "173258",
  name: "Carleton College",
  short_name: "Carleton",
  alias: "",
  city: "Northfield",
  state: "MN",
  sector: "private" as const,
  degrees: ["bachelors"] as const,
  default_housing: "on_campus" as const,
};

const MACALESTER = {
  unit_id: "173902",
  name: "Macalester College",
  short_name: "Macalester",
  alias: "",
  city: "Saint Paul",
  state: "MN",
  sector: "private" as const,
  degrees: ["bachelors"] as const,
  default_housing: "on_campus" as const,
};

const ECONOMICS = {
  cip_code: "45.06",
  name: "Economics",
};

export function sampleScenario(): Scenario {
  return {
    version: 1,
    profile: {
      homeState: "MN",
      familyIncome: 52000,
      parentContribution: 2500,
      studentContribution: 3000,
    },
    offers: [
      {
        id: "sample-umn",
        college: { ...UMN, degrees: [...UMN.degrees] },
        major: { ...ECONOMICS, at_school: true, pay: { amount: 74244 } },
        degreeType: "bachelors",
        housing: "on_campus",
        scholarships: [],
      },
      {
        id: "sample-carleton",
        college: { ...CARLETON, degrees: [...CARLETON.degrees] },
        major: { ...ECONOMICS, at_school: true, pay: { amount: 86855 } },
        degreeType: "bachelors",
        housing: "on_campus",
        scholarships: [],
      },
      {
        id: "sample-macalester",
        college: { ...MACALESTER, degrees: [...MACALESTER.degrees] },
        major: { ...ECONOMICS, at_school: true, pay: { amount: 77963 } },
        degreeType: "bachelors",
        housing: "on_campus",
        scholarships: [],
      },
    ],
  };
}

export const POPULAR_COLLEGE_IDS = [
  "174066",
  "173258",
  "173902",
  "173920",
  "240444",
  "139755",
  "170976",
  "110635",
];
