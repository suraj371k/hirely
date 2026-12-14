import { APPLICATION_FIELDS, type WizardStepKey } from "./constants";
import {
  createDefaultValues,
  parseOptions,
  type JobFormValues,
} from "./schema";
import type { JobDetail, JobPayload } from "./types";

const str = (v: string | null | undefined) => v ?? "";
const numStr = (v: number | null | undefined) => (v == null ? "" : String(v));

// Only whole, non-negative numbers; anything else counts as "not set"
const toInt = (s: string) => (/^\d+$/.test(s.trim()) ? Number(s.trim()) : null);
const orNull = (s: string) => s.trim() || null;

// Server job -> form values (used when resuming a draft)
export function toFormValues(job: JobDetail): JobFormValues {
  const defaults = createDefaultValues();

  return {
    title: job.title,
    department: job.department ?? "",
    location: str(job.location),
    workMode: job.workMode ?? "",
    employmentType: job.employmentType ?? "",
    openings: String(job.openings),
    salaryCurrency: job.salaryCurrency || defaults.salaryCurrency,
    salaryMin: numStr(job.salaryMin),
    salaryMax: numStr(job.salaryMax),
    salaryPeriod: job.salaryPeriod,
    closingDate: job.closingDate ? job.closingDate.slice(0, 10) : "",

    aboutRole: str(job.aboutRole),
    responsibilities: str(job.responsibilities),
    lookingFor: str(job.lookingFor),
    benefits: str(job.benefits),

    minExperienceYears: numStr(job.minExperienceYears),
    requirements: job.requirements.length
      ? job.requirements.map((r) => ({
          name: r.name,
          type: r.type,
          importance: r.importance,
        }))
      : defaults.requirements,

    screeningQuestions: job.screeningQuestions.map((q) => ({
      question: q.question,
      type: q.type,
      optionsText: q.options.join("\n"),
      required: q.required,
    })),
    candidateFields: job.candidateFields.length
      ? APPLICATION_FIELDS.map((field) => {
          const saved = job.candidateFields.find((f) => f.field === field);
          return { field, enabled: Boolean(saved), required: saved?.required ?? false };
        })
      : defaults.candidateFields,

    interviewDurationMinutes: numStr(job.interviewDurationMinutes),
    liveCodingEnabled: job.liveCodingEnabled,
    reminderHoursBefore: job.reminderHoursBefore.map(String),
    interviewerMembershipIds: job.interviewers.map((i) => i.membershipId),
    rubric: job.rubric.map((c) => ({
      name: c.name,
      description: str(c.description),
      weight: String(c.weight),
    })),
  };
}

// Form values -> request body for ONE step. Each step sends only its own
// fields, so saving step 3 can never overwrite what was saved in step 2.
// Blank optional values are sent as null so they can be cleared; half-filled
// rows are dropped (this is also what makes "Save and exit" safe mid-step).
export function buildPayload(step: WizardStepKey, v: JobFormValues): JobPayload {
  switch (step) {
    case "basics":
      return {
        title: v.title.trim(),
        department: v.department || null,
        location: orNull(v.location),
        workMode: v.workMode || null,
        employmentType: v.employmentType || null,
        openings: toInt(v.openings) ?? undefined,
        salaryCurrency: v.salaryCurrency,
        salaryPeriod: v.salaryPeriod,
        salaryMin: toInt(v.salaryMin),
        salaryMax: toInt(v.salaryMax),
        closingDate: v.closingDate || null,
      };

    case "description":
      return {
        aboutRole: orNull(v.aboutRole),
        responsibilities: orNull(v.responsibilities),
        lookingFor: orNull(v.lookingFor),
        benefits: orNull(v.benefits),
      };

    case "requirements":
      return {
        minExperienceYears: toInt(v.minExperienceYears),
        requirements: v.requirements
          .filter((r) => r.name.trim())
          .map((r) => ({
            name: r.name.trim(),
            type: r.type,
            importance: r.importance,
          })),
      };

    case "application":
      return {
        screeningQuestions: v.screeningQuestions
          .filter((q) => q.question.trim())
          .map((q) => ({
            question: q.question.trim(),
            type: q.type,
            options: q.type === "MULTIPLE_CHOICE" ? parseOptions(q.optionsText) : [],
            required: q.required,
          })),
        candidateFields: v.candidateFields
          .filter((f) => f.enabled)
          .map((f) => ({ field: f.field, required: f.required })),
      };

    case "interview":
      return {
        interviewDurationMinutes: toInt(v.interviewDurationMinutes),
        liveCodingEnabled: v.liveCodingEnabled,
        reminderHoursBefore: v.reminderHoursBefore.map(Number),
        interviewerMembershipIds: v.interviewerMembershipIds,
        rubric: v.rubric
          .filter((c) => c.name.trim() && toInt(c.weight) !== null)
          .map((c) => ({
            name: c.name.trim(),
            description: orNull(c.description) ?? undefined,
            weight: toInt(c.weight) as number,
          })),
      };
  }
}
