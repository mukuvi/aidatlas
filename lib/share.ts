import LZString from "lz-string";
import { scenarioSchema } from "./schemas";
import type { DegreeType, Housing, OfferInput, Scenario } from "./types";

const SHARE_PREFIX = "c";
const DEGREE_BITS: [number, DegreeType][] = [
  [1, "bachelors"],
  [2, "associates"],
  [4, "masters"],
];
const DEGREE_TYPES: DegreeType[] = ["bachelors", "associates", "masters"];
const HOUSING_TYPES: Housing[] = [
  "on_campus",
  "off_campus_with_family",
  "off_campus_not_with_family",
];

type CompactOffer = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  number,
  number,
  number,
  string,
  string,
  number,
  number,
  number,
  number,
  [string, number, number][],
];

interface CompactScenario {
  v: number;
  p: [string, number, number, number];
  o: CompactOffer[];
}

function fromBase64Url(encoded: string): Uint8Array {
  const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function housingCode(housing?: Housing): number {
  if (!housing) return -1;
  return HOUSING_TYPES.indexOf(housing);
}

function degreeMask(degrees: DegreeType[]): number {
  return degrees.reduce(
    (mask, degree) => mask | (DEGREE_BITS.find(([, value]) => value === degree)?.[0] ?? 0),
    0,
  );
}

function compactOffer(offer: OfferInput): CompactOffer {
  return [
    offer.id,
    offer.college.unit_id,
    offer.college.name,
    offer.college.short_name ?? "",
    offer.college.alias ?? "",
    offer.college.city ?? "",
    offer.college.state ?? "",
    offer.college.sector === "private" ? 1 : offer.college.sector === "public" ? 0 : -1,
    degreeMask(offer.college.degrees),
    housingCode(offer.college.default_housing),
    offer.major.cip_code,
    offer.major.name,
    offer.major.at_school ? 1 : 0,
    offer.major.pay?.amount ?? 0,
    Math.max(0, DEGREE_TYPES.indexOf(offer.degreeType)),
    Math.max(0, housingCode(offer.housing)),
    offer.scholarships.map((row) => [row.name, row.amount, row.is_recurring ? 1 : 0]),
  ];
}

function expandOffer(row: CompactOffer, index: number): OfferInput {
  const [
    id,
    unitId,
    name,
    shortName,
    alias,
    city,
    state,
    sectorCode,
    degreesMask,
    defaultHousingCode,
    cipCode,
    majorName,
    atSchool,
    payAmount,
    degreeTypeCode,
    housingCodeValue,
    scholarships,
  ] = row;
  const degrees = DEGREE_BITS.filter(([bit]) => degreesMask & bit).map(([, value]) => value);
  const college: OfferInput["college"] = {
    unit_id: unitId,
    name,
    degrees: degrees.length > 0 ? degrees : ["bachelors"],
  };
  if (shortName) college.short_name = shortName;
  college.alias = alias || "";
  if (city) college.city = city;
  if (state) college.state = state;
  if (sectorCode === 0) college.sector = "public";
  if (sectorCode === 1) college.sector = "private";
  if (defaultHousingCode >= 0 && HOUSING_TYPES[defaultHousingCode]) {
    college.default_housing = HOUSING_TYPES[defaultHousingCode];
  }
  const major: OfferInput["major"] = {
    cip_code: cipCode,
    name: majorName,
    at_school: Boolean(atSchool),
  };
  if (payAmount > 0) major.pay = { amount: payAmount };
  return {
    id: id || `shared-offer-${index + 1}`,
    college,
    major,
    degreeType: DEGREE_TYPES[degreeTypeCode] ?? "bachelors",
    housing: HOUSING_TYPES[housingCodeValue] ?? "on_campus",
    scholarships: scholarships.map(([awardName, amount, recurring]) => ({
      name: awardName,
      amount,
      is_recurring: Boolean(recurring),
    })),
  };
}

export function encodeScenario(scenario: Scenario): string {
  const checked = scenarioSchema.safeParse(scenario);
  if (!checked.success) return "";
  const compact: CompactScenario = {
    v: scenario.version,
    p: [
      scenario.profile.homeState,
      scenario.profile.familyIncome,
      scenario.profile.parentContribution,
      scenario.profile.studentContribution,
    ],
    o: scenario.offers.map(compactOffer),
  };
  const compressed = LZString.compressToBase64(JSON.stringify(compact))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  return `${SHARE_PREFIX}${compressed}`;
}

function decodeCompact(encoded: string): Scenario | null {
  const compressed = encoded.slice(SHARE_PREFIX.length);
  const json = LZString.decompressFromBase64(
    compressed.replace(/-/g, "+").replace(/_/g, "/"),
  );
  if (!json) return null;
  const raw = JSON.parse(json) as CompactScenario;
  if (!raw || raw.v !== 1 || !Array.isArray(raw.p) || !Array.isArray(raw.o)) {
    return null;
  }
  if (raw.o.length === 0 || raw.o.length > 4) return null;
  const scenario = {
    version: 1 as const,
    profile: {
      homeState: raw.p[0],
      familyIncome: raw.p[1],
      parentContribution: raw.p[2],
      studentContribution: raw.p[3],
    },
    offers: raw.o.map((row, index) => expandOffer(row, index)),
  };
  const result = scenarioSchema.safeParse(scenario);
  if (!result.success) return null;
  return result.data as Scenario;
}

function decodeLegacy(encoded: string): Scenario | null {
  try {
    const parsed = JSON.parse(
      new TextDecoder().decode(fromBase64Url(encoded)),
    );
    const result = scenarioSchema.safeParse(parsed);
    if (!result.success) return null;
    return result.data as Scenario;
  } catch {
    return null;
  }
}

export function decodeScenario(encoded: string): Scenario | null {
  if (!encoded || encoded.length > 30_000) return null;
  try {
    if (encoded.startsWith(SHARE_PREFIX)) return decodeCompact(encoded);
    if (encoded.startsWith("eyJ")) return decodeLegacy(encoded);
    return null;
  } catch {
    return null;
  }
}

export function scenarioKey(scenario: Scenario): string {
  return encodeScenario(scenario);
}
