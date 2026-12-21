import { z } from "zod";

export const US_STATES = [
  ["AL", "Alabama"],
  ["AK", "Alaska"],
  ["AZ", "Arizona"],
  ["AR", "Arkansas"],
  ["CA", "California"],
  ["CO", "Colorado"],
  ["CT", "Connecticut"],
  ["DE", "Delaware"],
  ["DC", "District of Columbia"],
  ["FL", "Florida"],
  ["GA", "Georgia"],
  ["HI", "Hawaii"],
  ["ID", "Idaho"],
  ["IL", "Illinois"],
  ["IN", "Indiana"],
  ["IA", "Iowa"],
  ["KS", "Kansas"],
  ["KY", "Kentucky"],
  ["LA", "Louisiana"],
  ["ME", "Maine"],
  ["MD", "Maryland"],
  ["MA", "Massachusetts"],
  ["MI", "Michigan"],
  ["MN", "Minnesota"],
  ["MS", "Mississippi"],
  ["MO", "Missouri"],
  ["MT", "Montana"],
  ["NE", "Nebraska"],
  ["NV", "Nevada"],
  ["NH", "New Hampshire"],
  ["NJ", "New Jersey"],
  ["NM", "New Mexico"],
  ["NY", "New York"],
  ["NC", "North Carolina"],
  ["ND", "North Dakota"],
  ["OH", "Ohio"],
  ["OK", "Oklahoma"],
  ["OR", "Oregon"],
  ["PA", "Pennsylvania"],
  ["RI", "Rhode Island"],
  ["SC", "South Carolina"],
  ["SD", "South Dakota"],
  ["TN", "Tennessee"],
  ["TX", "Texas"],
  ["UT", "Utah"],
  ["VT", "Vermont"],
  ["VA", "Virginia"],
  ["WA", "Washington"],
  ["WV", "West Virginia"],
  ["WI", "Wisconsin"],
  ["WY", "Wyoming"],
] as const;

export const HOUSING_OPTIONS = [
  { value: "on_campus", label: "On campus" },
  { value: "off_campus_with_family", label: "Off campus, with family" },
  { value: "off_campus_not_with_family", label: "Off campus, not with family" },
] as const;

export const DEGREE_LABELS: Record<string, string> = {
  bachelors: "Bachelor's",
  associates: "Associate",
  masters: "Master's",
};

export const scholarshipSchema = z
  .object({
    name: z.string().trim().min(1, "Give the award a name.").max(120),
    amount: z
      .number({ error: "Enter an amount." })
      .min(0, "Amount cannot be negative.")
      .max(1_000_000, "That amount looks too large."),
    is_recurring: z.boolean(),
  })
  .strict();

export const planRequestSchema = z
  .object({
    profile: z
      .object({
        homeState: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^[A-Z]{2}$/, "Choose a home state."),
        familyIncome: z
          .number({ error: "Enter your household income." })
          .min(0, "Income cannot be negative.")
          .max(10_000_000, "That income looks too large."),
        parentContribution: z
          .number({ error: "Enter the family contribution." })
          .min(0, "Contribution cannot be negative.")
          .max(10_000_000, "That contribution looks too large."),
        studentContribution: z
          .number({ error: "Enter the student contribution." })
          .min(0, "Contribution cannot be negative.")
          .max(10_000_000, "That contribution looks too large."),
      })
      .strict(),
    offer: z
      .object({
        id: z.string().min(1).max(80).optional(),
        collegeId: z.string().regex(/^\d{1,12}$/, "Choose a college."),
        major: z.string().trim().min(1, "Choose a major.").max(120),
        degreeType: z.enum(["bachelors", "associates", "masters"]),
        housing: z.enum([
          "on_campus",
          "off_campus_with_family",
          "off_campus_not_with_family",
        ]),
        scholarships: z.array(scholarshipSchema).max(10).default([]),
      })
      .strict(),
  })
  .strict();

export type PlanRequestParsed = z.infer<typeof planRequestSchema>;

const degreeTypeSchema = z.enum(["bachelors", "associates", "masters"]);
const housingSchema = z.enum([
  "on_campus",
  "off_campus_with_family",
  "off_campus_not_with_family",
]);

const collegeSchema = z
  .object({
    unit_id: z.string().regex(/^\d{1,12}$/),
    name: z.string().min(1).max(240),
    short_name: z.string().max(240).optional(),
    alias: z.string().max(1200).optional(),
    city: z.string().max(120).optional(),
    state: z.string().max(2).optional(),
    sector: z.enum(["public", "private"]).optional(),
    degrees: z.array(degreeTypeSchema).min(1).max(3),
    default_housing: housingSchema.optional(),
  })
  .strict();

const majorSchema = z
  .object({
    cip_code: z.string().min(1).max(20),
    name: z.string().min(1).max(240),
    at_school: z.boolean().optional(),
    pay: z
      .object({
        amount: z.number().min(0),
        basis: z
          .object({
            source: z.string().optional(),
            data_year: z.number().nullable().optional(),
            projected_to_year: z.number().nullable().optional(),
            equivalent_major_name: z.string().optional(),
          })
          .optional(),
      })
      .optional(),
  })
  .strict();

export const scenarioSchema = z
  .object({
    version: z.literal(1),
    profile: z
      .object({
        homeState: z.string().regex(/^[A-Z]{2}$/),
        familyIncome: z.number().min(0).max(10_000_000),
        parentContribution: z.number().min(0).max(10_000_000),
        studentContribution: z.number().min(0).max(10_000_000),
      })
      .strict(),
    offers: z
      .array(
        z
          .object({
            id: z.string().min(1).max(80),
            college: collegeSchema,
            major: majorSchema,
            degreeType: degreeTypeSchema,
            housing: housingSchema,
            scholarships: z.array(scholarshipSchema).max(10),
          })
          .strict(),
      )
      .min(1)
      .max(4),
  })
  .strict();

export type ScenarioParsed = z.infer<typeof scenarioSchema>;

export function firstIssueMessage(
  error: z.ZodError,
): { message: string; field?: string } {
  const issue = error.issues[0];
  return {
    message: issue?.message ?? "Please check the form.",
    field: issue?.path?.join("."),
  };
}
