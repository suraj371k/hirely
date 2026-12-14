import * as z from "zod";

import {
  APPLICATION_FIELDS,
  DEPARTMENTS,
  EMPLOYMENT_TYPES,
  QUESTION_TYPES,
  REQUIREMENT_IMPORTANCES,
  REQUIREMENT_TYPES,
  SALARY_PERIODS,
  WORK_MODES,
  type ApplicationField,
  type Department,
  type EmploymentType,
  type QuestionType,
  type RequirementImportance,
  type RequirementType,
  type SalaryPeriod,
  type WizardStepKey,
  type WorkMode,
} from "./constants";

// The whole wizard is ONE react-hook-form. Every input is kept as a string
// (or boolean / list of strings) and converted to numbers in mappers.ts.
export type JobFormValues = {
  // 1. Basics
  title: string;
  department: Department | "";
  location: string;
  workMode: WorkMode | "";
  employmentType: EmploymentType | "";
  openings: string;
  salaryCurrency: string;
  salaryMin: string;
  salaryMax: string;
  salaryPeriod: SalaryPeriod;
  closingDate: string; // yyyy-mm-dd

  // 2. Description
  aboutRole: string;
  responsibilities: string;
  lookingFor: string;
  benefits: string;

  // 3. Requirements
  minExperienceYears: string;
  requirements: {
    name: string;
    type: RequirementType;
    importance: RequirementImportance;
  }[];

  // 4. Application
  screeningQuestions: {
    question: string;
    type: QuestionType;
    optionsText: string; // one option per line, only for MULTIPLE_CHOICE
    required: boolean;
  }[];
  candidateFields: {
    field: ApplicationField;
    enabled: boolean;
    required: boolean;
  }[];

  // 5. Interview plan
  interviewDurationMinutes: string;
  liveCodingEnabled: boolean;
  reminderHoursBefore: string[];
  interviewerMembershipIds: string[];
  rubric: { name: string; description: string; weight: string }[];
};

export function createDefaultValues(): JobFormValues {
  return {
    title: "",
    department: "",
    location: "",
    workMode: "",
    employmentType: "",
    openings: "1",
    salaryCurrency: "₹",
    salaryMin: "",
    salaryMax: "",
    salaryPeriod: "YEAR",
    closingDate: "",

    aboutRole: "",
    responsibilities: "",
    lookingFor: "",
    benefits: "",

    minExperienceYears: "",
    requirements: [{ name: "", type: "MUST_HAVE", importance: "MEDIUM" }],

    screeningQuestions: [],
    candidateFields: [
      { field: "RESUME", enabled: true, required: true },
      { field: "LINKEDIN", enabled: true, required: false },
      { field: "GITHUB", enabled: true, required: false },
      { field: "PORTFOLIO", enabled: false, required: false },
    ],

    interviewDurationMinutes: "45",
    liveCodingEnabled: false,
    reminderHoursBefore: ["24", "1"],
    interviewerMembershipIds: [],
    rubric: [],
  };
}

export const parseOptions = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

// ───────────── per-step validation ─────────────

// "path.to.field" -> message, e.g. "requirements.0.name" -> "Enter a skill"
export type StepErrors = Record<string, string>;

const intField = (message: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, message)
    .refine((v) => Number(v) >= min && Number(v) <= max, message);

const optionalIntField = (message: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .refine(
      (v) =>
        v === "" || (/^\d+$/.test(v) && Number(v) >= min && Number(v) <= max),
      message,
    );

const basicsSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Job title must be at least 2 characters")
      .max(120, "Job title must be no more than 120 characters"),
    department: z.enum(DEPARTMENTS, { error: "Select a department" }),
    location: z
      .string()
      .trim()
      .min(1, "Enter the job location")
      .max(120, "Location must be no more than 120 characters"),
    workMode: z.enum(WORK_MODES, { error: "Select a work mode" }),
    employmentType: z.enum(EMPLOYMENT_TYPES, {
      error: "Select an employment type",
    }),
    openings: intField("Enter a number between 1 and 1000", 1, 1000),
    salaryCurrency: z.string().trim().min(1).max(8),
    salaryMin: optionalIntField("Enter a whole number", 0, 2_000_000_000),
    salaryMax: optionalIntField("Enter a whole number", 0, 2_000_000_000),
    salaryPeriod: z.enum(SALARY_PERIODS),
    closingDate: z.string(),
  })
  .superRefine((v, ctx) => {
    if (v.salaryMin && v.salaryMax && Number(v.salaryMin) > Number(v.salaryMax)) {
      ctx.addIssue({
        code: "custom",
        path: ["salaryMax"],
        message: "Maximum must be at least the minimum",
      });
    }
    if (v.closingDate && new Date(v.closingDate).getTime() <= Date.now()) {
      ctx.addIssue({
        code: "custom",
        path: ["closingDate"],
        message: "Closing date must be in the future",
      });
    }
  });

const longText = (max = 10000) =>
  z.string().max(max, `Must be no more than ${max} characters`);

const descriptionSchema = z.object({
  aboutRole: z
    .string()
    .trim()
    .min(1, "Describe the role")
    .max(10000, "Must be no more than 10000 characters"),
  responsibilities: longText(),
  lookingFor: longText(),
  benefits: longText(),
});

const requirementsSchema = z.object({
  minExperienceYears: optionalIntField("Enter a number between 0 and 60", 0, 60),
  requirements: z
    .array(
      z.object({
        name: z
          .string()
          .trim()
          .min(1, "Enter a skill or requirement")
          .max(80, "Must be no more than 80 characters"),
        type: z.enum(REQUIREMENT_TYPES),
        importance: z.enum(REQUIREMENT_IMPORTANCES),
      }),
    )
    .min(1, "Add at least one requirement")
    .max(30, "You can add up to 30 requirements"),
});

const applicationSchema = z.object({
  screeningQuestions: z
    .array(
      z
        .object({
          question: z
            .string()
            .trim()
            .min(1, "Enter the question")
            .max(300, "Must be no more than 300 characters"),
          type: z.enum(QUESTION_TYPES),
          optionsText: z.string(),
          required: z.boolean(),
        })
        .superRefine((q, ctx) => {
          if (q.type !== "MULTIPLE_CHOICE") return;
          const count = parseOptions(q.optionsText).length;
          if (count < 2 || count > 10) {
            ctx.addIssue({
              code: "custom",
              path: ["optionsText"],
              message: "Add 2 to 10 options, one per line",
            });
          }
        }),
    )
    .max(20, "You can add up to 20 questions"),
  candidateFields: z
    .array(
      z.object({
        field: z.enum(APPLICATION_FIELDS),
        enabled: z.boolean(),
        required: z.boolean(),
      }),
    )
    .refine((fields) => fields.some((f) => f.enabled), {
      message: "Show at least one field on the application form",
    }),
});

const interviewSchema = z
  .object({
    interviewDurationMinutes: intField(
      "Enter a duration between 5 and 480 minutes",
      5,
      480,
    ),
    liveCodingEnabled: z.boolean(),
    reminderHoursBefore: z.array(z.string()),
    interviewerMembershipIds: z
      .array(z.string())
      .min(1, "Select at least one interviewer"),
    rubric: z
      .array(
        z.object({
          name: z
            .string()
            .trim()
            .min(1, "Enter a criterion name")
            .max(80, "Must be no more than 80 characters"),
          description: z.string().max(500, "Must be no more than 500 characters"),
          weight: intField("Enter 1 to 100", 1, 100),
        }),
      )
      .min(1, "Add at least one evaluation criterion")
      .max(15, "You can add up to 15 criteria"),
  })
  .superRefine((v, ctx) => {
    const total = v.rubric.reduce((sum, c) => sum + Number(c.weight), 0);
    if (total !== 100) {
      ctx.addIssue({
        code: "custom",
        path: ["rubric"],
        message: `Rubric weights must total 100% (currently ${total}%)`,
      });
    }
  });

const stepSchemas: Record<WizardStepKey, z.ZodType> = {
  basics: basicsSchema,
  description: descriptionSchema,
  requirements: requirementsSchema,
  application: applicationSchema,
  interview: interviewSchema,
};

export function validateStep(
  step: WizardStepKey,
  values: JobFormValues,
): StepErrors {
  const result = stepSchemas[step].safeParse(values);
  if (result.success) return {};

  const errors: StepErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".");
    if (!(key in errors)) errors[key] = issue.message;
  }
  return errors;
}
