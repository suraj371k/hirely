"use client";

import { useFormContext } from "react-hook-form";

import {
  ANSWER_MAX_LENGTH,
  NOTICE_PERIOD_OPTIONS,
  EXPERIENCE_OPTIONS,
} from "../constants";
import { Field, Select, TextArea, TextInput } from "@/features/jobs/components/form-ui";
import type { PublicScreeningQuestion } from "@/features/jobs/public-types";
import type { ApplyFormValues } from "../schema";

function QuestionLabel({ question }: { question: PublicScreeningQuestion }) {
  return (
    <>
      {question.question}
      {question.required ? (
        <span aria-hidden="true" className="ml-0.5 text-red-500">
          *
        </span>
      ) : (
        <span className="ml-1.5 text-[11px] font-normal text-zinc-400">
          Optional
        </span>
      )}
    </>
  );
}

function RadioOption({ value, label, name }: { value: string; label: string; name: `answers.${string}` }) {
  const { register } = useFormContext<ApplyFormValues>();

  return (
    <label className="flex cursor-pointer items-center gap-2 text-[12px] text-zinc-700">
      <input
        type="radio"
        value={value}
        className="size-3.5 accent-blue-600"
        {...register(name)}
      />
      {label}
    </label>
  );
}

function QuestionField({ question }: { question: PublicScreeningQuestion }) {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<ApplyFormValues>();

  const name = `answers.${question.id}` as const;
  const error = errors.answers?.[question.id]?.message;

  return (
    <div className="space-y-2">
      {question.type === "TEXT" ? (
        <>
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor={`answer-${question.id}`}
              className="text-[12px] font-medium text-zinc-900"
            >
              <QuestionLabel question={question} />
            </label>
            <span className="shrink-0 text-[11px] text-zinc-400">
              {(watch(name) ?? "").length} / {ANSWER_MAX_LENGTH}
            </span>
          </div>
          <TextArea
            id={`answer-${question.id}`}
            maxLength={ANSWER_MAX_LENGTH}
            aria-invalid={Boolean(error) || undefined}
            className="min-h-20"
            {...register(name)}
          />
        </>
      ) : (
        <fieldset>
          <legend className="text-[12px] font-medium text-zinc-900">
            <QuestionLabel question={question} />
          </legend>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2">
            {question.type === "YES_NO" ? (
              <>
                <RadioOption name={name} value="yes" label="Yes" />
                <RadioOption name={name} value="no" label="No" />
              </>
            ) : (
              question.options.map((option) => (
                <RadioOption
                  key={option}
                  name={name}
                  value={option}
                  label={option}
                />
              ))
            )}
          </div>
        </fieldset>
      )}

      {error && (
        <p role="alert" className="text-[11px] text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default function DetailsStep({
  questions,
}: {
  questions: PublicScreeningQuestion[];
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ApplyFormValues>();

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5">
      <h2 className="text-[14px] font-semibold text-zinc-950">
        Candidate details
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
          <TextInput
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 98450 12345"
            aria-invalid={Boolean(errors.phone) || undefined}
            {...register("phone")}
          />
        </Field>

        <Field
          label="Current location"
          htmlFor="location"
          error={errors.location?.message}
        >
          <TextInput
            id="location"
            type="text"
            autoComplete="address-level2"
            placeholder="Bengaluru, Karnataka"
            aria-invalid={Boolean(errors.location) || undefined}
            {...register("location")}
          />
        </Field>

        <Field
          label="Total experience"
          htmlFor="experience"
          error={errors.experience?.message}
        >
          <Select
            id="experience"
            aria-invalid={Boolean(errors.experience) || undefined}
            {...register("experience")}
          >
            <option value="">Select experience</option>
            {EXPERIENCE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Notice period"
          htmlFor="noticePeriod"
          error={errors.noticePeriod?.message}
        >
          <Select
            id="noticePeriod"
            aria-invalid={Boolean(errors.noticePeriod) || undefined}
            {...register("noticePeriod")}
          >
            <option value="">Select notice period</option>
            {NOTICE_PERIOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="LinkedIn URL"
          htmlFor="linkedinUrl"
          error={errors.linkedinUrl?.message}
        >
          <TextInput
            id="linkedinUrl"
            type="url"
            inputMode="url"
            placeholder="https://linkedin.com/in/alexmorgan-dev"
            aria-invalid={Boolean(errors.linkedinUrl) || undefined}
            {...register("linkedinUrl")}
          />
        </Field>

        <Field
          label="GitHub or portfolio URL"
          htmlFor="portfolioUrl"
          optional
          error={errors.portfolioUrl?.message}
        >
          <TextInput
            id="portfolioUrl"
            type="url"
            inputMode="url"
            placeholder="https://github.com/alexmorgan"
            aria-invalid={Boolean(errors.portfolioUrl) || undefined}
            {...register("portfolioUrl")}
          />
        </Field>
      </div>

      {questions.length > 0 && (
        <div className="mt-6 space-y-5 border-t border-zinc-100 pt-5">
          <h3 className="text-[13px] font-semibold text-zinc-950">
            Screening questions
          </h3>
          {questions.map((question) => (
            <QuestionField key={question.id} question={question} />
          ))}
        </div>
      )}
    </section>
  );
}
