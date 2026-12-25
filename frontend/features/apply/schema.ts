import { z } from "zod";

import type { PublicScreeningQuestion } from "@/features/jobs/public-types";
import { ANSWER_MAX_LENGTH } from "./constants";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (value) => !value || /^https?:\/\/\S+$/i.test(value),
    "Enter a valid URL that starts with http:// or https://",
  );

export const ApplySchema = z.object({
  phone: z.string().trim().min(5, "Enter a valid phone number"),
  location: z.string().trim().min(2, "Enter your current location"),
  experience: z.string().min(1, "Select your total experience"),
  noticePeriod: z.string().min(1, "Select your notice period"),
  linkedinUrl: optionalUrl,
  portfolioUrl: optionalUrl,
  // Answers to the job's screening questions, keyed by question id.
  // Which ones are required depends on the job, so that is checked by
  // validateAnswers() below instead of in this static schema.
  answers: z.record(z.string(), z.string()),
  consent: z.boolean(),
});

export type ApplyFormValues = z.infer<typeof ApplySchema>;

export function createApplyDefaults(): ApplyFormValues {
  return {
    phone: "",
    location: "",
    experience: "",
    noticePeriod: "",
    linkedinUrl: "",
    portfolioUrl: "",
    answers: {},
    consent: false,
  };
}

export const DETAILS_FIELDS: (keyof ApplyFormValues)[] = [
  "phone",
  "location",
  "experience",
  "noticePeriod",
  "linkedinUrl",
  "portfolioUrl",
];

// Returns { [questionId]: message } for every answer that is missing or too long.
export function validateAnswers(
  questions: PublicScreeningQuestion[],
  answers: Record<string, string>,
) {
  const errors: Record<string, string> = {};

  for (const question of questions) {
    const value = (answers[question.id] ?? "").trim();

    if (question.required && !value) {
      errors[question.id] = "This question is required";
    } else if (value.length > ANSWER_MAX_LENGTH) {
      errors[question.id] =
        `Keep your answer under ${ANSWER_MAX_LENGTH} characters`;
    }
  }

  return errors;
}
