import type { ApplyStep, JobSummary } from "./types";

export const APPLY_STEPS: ApplyStep[] = [
  { key: "resume", label: "Resume" },
  { key: "details", label: "Details" },
  { key: "review", label: "Review" },
];

export const MAX_RESUME_MB = 5;
export const MAX_RESUME_BYTES = MAX_RESUME_MB * 1024 * 1024;

// Values are the backend enum names (Experience / NoticePeriod), sent as-is on submit.
export const EXPERIENCE_OPTIONS = [
  { value: "ZERO_TO_ONE_YEAR", label: "0–1 years" },
  { value: "ONE_TO_THREE_YEAR", label: "1–3 years" },
  { value: "THREE_TO_FIVE_YEAR", label: "3–5 years" },
  { value: "FIVE_TO_SEVEN_YEAR", label: "5–7 years" },
  { value: "SEVEN_PLUS", label: "7+ years" },
];

export const NOTICE_PERIOD_OPTIONS = [
  { value: "IMMEDIATE", label: "Immediate" },
  { value: "FIFTEEN_DAYS", label: "15 days" },
  { value: "THIRTY_DAYS", label: "30 days" },
  { value: "SIXTY_DAYS", label: "60 days" },
  { value: "NINETY_DAYS", label: "90 days" },
];

export const ANSWER_MAX_LENGTH = 500;

// Shown when the page is opened without a ?job= slug, so the layout
// can be previewed on its own.
export const FALLBACK_JOB: JobSummary = {
  title: "Senior Frontend Engineer",
  organizationName: "Northwind Labs",
  meta: "Bengaluru, India (Hybrid)",
};

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function optionLabel(
  options: { value: string; label: string }[],
  value: string,
) {
  return options.find((o) => o.value === value)?.label ?? "—";
}
