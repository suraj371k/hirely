// Option lists + labels shared by the job wizard. Values mirror the backend enums.

export const DEPARTMENTS = [
  "ENGINEERING",
  "PRODUCT",
  "DESIGN",
  "DATA",
  "MARKETING",
  "SALES",
  "HR",
  "FINANCE",
  "OPERATIONS",
  "SUPPORT",
  "OTHER",
] as const;
export type Department = (typeof DEPARTMENTS)[number];
export const DEPARTMENT_LABELS: Record<Department, string> = {
  ENGINEERING: "Engineering",
  PRODUCT: "Product",
  DESIGN: "Design",
  DATA: "Data",
  MARKETING: "Marketing",
  SALES: "Sales",
  HR: "HR",
  FINANCE: "Finance",
  OPERATIONS: "Operations",
  SUPPORT: "Support",
  OTHER: "Other",
};

export const WORK_MODES = ["ONSITE", "HYBRID", "REMOTE"] as const;
export type WorkMode = (typeof WORK_MODES)[number];
export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  ONSITE: "Onsite",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};

export const EMPLOYMENT_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};

export const SALARY_PERIODS = ["YEAR", "MONTH"] as const;
export type SalaryPeriod = (typeof SALARY_PERIODS)[number];
export const SALARY_PERIOD_LABELS: Record<SalaryPeriod, string> = {
  YEAR: "per year",
  MONTH: "per month",
};

export const CURRENCIES = ["₹", "$", "€", "£"] as const;

export const REQUIREMENT_TYPES = ["MUST_HAVE", "NICE_TO_HAVE"] as const;
export type RequirementType = (typeof REQUIREMENT_TYPES)[number];
export const REQUIREMENT_TYPE_LABELS: Record<RequirementType, string> = {
  MUST_HAVE: "Must-have",
  NICE_TO_HAVE: "Nice-to-have",
};

export const REQUIREMENT_IMPORTANCES = ["HIGH", "MEDIUM", "LOW"] as const;
export type RequirementImportance = (typeof REQUIREMENT_IMPORTANCES)[number];
export const REQUIREMENT_IMPORTANCE_LABELS: Record<
  RequirementImportance,
  string
> = {
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

export const QUESTION_TYPES = ["TEXT", "YES_NO", "MULTIPLE_CHOICE"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];
export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  TEXT: "Short answer",
  YES_NO: "Yes / No",
  MULTIPLE_CHOICE: "Multiple choice",
};

export const APPLICATION_FIELDS = [
  "RESUME",
  "LINKEDIN",
  "GITHUB",
  "PORTFOLIO",
] as const;
export type ApplicationField = (typeof APPLICATION_FIELDS)[number];
export const APPLICATION_FIELD_LABELS: Record<ApplicationField, string> = {
  RESUME: "Resume",
  LINKEDIN: "LinkedIn",
  GITHUB: "GitHub",
  PORTFOLIO: "Portfolio",
};

export const REMINDER_OPTIONS = [48, 24, 4, 1] as const;

export type JobStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

// Wizard steps (the review screen is a sixth, separate screen)
export const WIZARD_STEPS = [
  {
    key: "basics",
    label: "Basics",
    title: "Role basics",
    description:
      "Core details shown on your public job page and candidate emails.",
  },
  {
    key: "description",
    label: "Description",
    title: "Role description",
    description:
      "Tell candidates about the role, the work and what you offer.",
  },
  {
    key: "requirements",
    label: "Requirements",
    title: "Requirements",
    description:
      "Used by AI screening to highlight strong matches. Candidates are never auto-rejected.",
  },
  {
    key: "application",
    label: "Application",
    title: "Application form",
    description: "Choose what candidates fill in when they apply.",
  },
  {
    key: "interview",
    label: "Interview plan",
    title: "Interview plan",
    description:
      "Set the format, who interviews, and how candidates are evaluated.",
  },
] as const;

export type WizardStepKey = (typeof WIZARD_STEPS)[number]["key"];
export type StepKey = WizardStepKey | "review";
export const STEP_ORDER: StepKey[] = [
  ...WIZARD_STEPS.map((s) => s.key),
  "review",
];

// Where "Back" / "Save and exit" / after-publish go.
export const JOBS_HOME_HREF = "/admin/jobs";
