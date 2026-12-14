"use client";

import { useFormContext, useWatch } from "react-hook-form";

import {
  CURRENCIES,
  DEPARTMENTS,
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
  SALARY_PERIODS,
  SALARY_PERIOD_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
} from "../../constants";
import { formatSalaryRange } from "../../format";
import type { JobFormValues, StepErrors } from "../../schema";
import { Field, SegmentedControl, Select, TextInput } from "../form-ui";

const toInt = (s: string) => (/^\d+$/.test(s.trim()) ? Number(s.trim()) : null);

export default function BasicsStep({ errors }: { errors: StepErrors }) {
  const { register, setValue, control } = useFormContext<JobFormValues>();
  const workMode = useWatch({ control, name: "workMode" });
  const [currency, salaryMin, salaryMax, period] = useWatch({
    control,
    name: ["salaryCurrency", "salaryMin", "salaryMax", "salaryPeriod"],
  });

  const salaryPreview = formatSalaryRange({
    min: toInt(salaryMin),
    max: toInt(salaryMax),
    currency,
    period,
  });

  return (
    <div className="space-y-5">
      <Field label="Job title" htmlFor="title" error={errors.title}>
        <TextInput
          id="title"
          placeholder="e.g. Senior Frontend Engineer"
          aria-invalid={Boolean(errors.title)}
          {...register("title")}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Department" htmlFor="department" error={errors.department}>
          <Select
            id="department"
            aria-invalid={Boolean(errors.department)}
            {...register("department")}
          >
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {DEPARTMENT_LABELS[d]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Location" htmlFor="location" error={errors.location}>
          <TextInput
            id="location"
            placeholder="e.g. Bengaluru, India"
            aria-invalid={Boolean(errors.location)}
            {...register("location")}
          />
        </Field>
      </div>

      <Field label="Work mode" error={errors.workMode}>
        <SegmentedControl
          label="Work mode"
          value={workMode}
          invalid={Boolean(errors.workMode)}
          options={WORK_MODES.map((m) => ({ value: m, label: WORK_MODE_LABELS[m] }))}
          onChange={(value) => setValue("workMode", value, { shouldDirty: true })}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Employment type"
          htmlFor="employmentType"
          error={errors.employmentType}
        >
          <Select
            id="employmentType"
            aria-invalid={Boolean(errors.employmentType)}
            {...register("employmentType")}
          >
            <option value="">Select type</option>
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {EMPLOYMENT_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Openings" htmlFor="openings" error={errors.openings}>
          <TextInput
            id="openings"
            type="number"
            min={1}
            max={1000}
            inputMode="numeric"
            aria-invalid={Boolean(errors.openings)}
            {...register("openings")}
          />
        </Field>
      </div>

      <Field
        label="Salary range"
        optional
        error={errors.salaryMin ?? errors.salaryMax}
        hint={salaryPreview ? `Shown to candidates as ${salaryPreview}` : undefined}
      >
        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <div className="w-16 shrink-0">
            <Select aria-label="Currency" {...register("salaryCurrency")}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <TextInput
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Min"
            aria-label="Minimum salary"
            aria-invalid={Boolean(errors.salaryMin)}
            {...register("salaryMin")}
          />
          <span aria-hidden="true" className="text-zinc-400">
            –
          </span>
          <TextInput
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Max"
            aria-label="Maximum salary"
            aria-invalid={Boolean(errors.salaryMax)}
            {...register("salaryMax")}
          />
          <div className="w-28 shrink-0">
            <Select aria-label="Salary period" {...register("salaryPeriod")}>
              {SALARY_PERIODS.map((p) => (
                <option key={p} value={p}>
                  {SALARY_PERIOD_LABELS[p]}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Field>

      <Field
        label="Closing date"
        htmlFor="closingDate"
        optional
        error={errors.closingDate}
        className="sm:max-w-[50%]"
      >
        <TextInput
          id="closingDate"
          type="date"
          aria-invalid={Boolean(errors.closingDate)}
          {...register("closingDate")}
        />
      </Field>
    </div>
  );
}
