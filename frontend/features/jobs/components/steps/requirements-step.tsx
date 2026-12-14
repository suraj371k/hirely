"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  REQUIREMENT_IMPORTANCES,
  REQUIREMENT_IMPORTANCE_LABELS,
  REQUIREMENT_TYPES,
  REQUIREMENT_TYPE_LABELS,
} from "../../constants";
import type { JobFormValues, StepErrors } from "../../schema";
import { Field, FieldError, Select, TextInput } from "../form-ui";

export default function RequirementsStep({ errors }: { errors: StepErrors }) {
  const { register, control } = useFormContext<JobFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "requirements",
  });

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div>
          <h3 className="text-[13px] font-medium text-zinc-900">
            Skills &amp; requirements
          </h3>
          <p className="text-[11px] text-zinc-500">
            Must-haves are checked first. Candidates missing one are highlighted
            for review, never auto-rejected.
          </p>
        </div>

        <ul className="space-y-2">
          {fields.map((field, index) => {
            const nameError = errors[`requirements.${index}.name`];
            return (
              <li
                key={field.id}
                className="grid grid-cols-[1fr_auto] gap-2 rounded-md border border-zinc-200 bg-zinc-50/60 p-2.5 sm:grid-cols-[1fr_9.5rem_7rem_auto]"
              >
                <div className="col-span-2 space-y-1 sm:col-span-1">
                  <TextInput
                    placeholder="e.g. React"
                    aria-label={`Requirement ${index + 1} name`}
                    aria-invalid={Boolean(nameError)}
                    {...register(`requirements.${index}.name`)}
                  />
                  <FieldError message={nameError} />
                </div>

                <Select
                  aria-label={`Requirement ${index + 1} type`}
                  {...register(`requirements.${index}.type`)}
                >
                  {REQUIREMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {REQUIREMENT_TYPE_LABELS[t]}
                    </option>
                  ))}
                </Select>

                <Select
                  aria-label={`Requirement ${index + 1} importance`}
                  {...register(`requirements.${index}.importance`)}
                >
                  {REQUIREMENT_IMPORTANCES.map((i) => (
                    <option key={i} value={i}>
                      {REQUIREMENT_IMPORTANCE_LABELS[i]}
                    </option>
                  ))}
                </Select>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove requirement ${index + 1}`}
                  onClick={() => remove(index)}
                  className="text-zinc-400 hover:text-red-600"
                >
                  <Trash2 />
                </Button>
              </li>
            );
          })}
        </ul>

        <FieldError message={errors.requirements} />

        <Button
          type="button"
          variant="outline"
          onClick={() =>
            append({ name: "", type: "MUST_HAVE", importance: "MEDIUM" })
          }
          disabled={fields.length >= 30}
          className="h-8 rounded-md border-zinc-300 text-[12px] font-medium text-zinc-700 shadow-none"
        >
          <Plus />
          Add requirement
        </Button>
      </div>

      <Field
        label="Minimum experience (years)"
        htmlFor="minExperienceYears"
        optional
        error={errors.minExperienceYears}
        className="sm:max-w-[50%]"
      >
        <TextInput
          id="minExperienceYears"
          type="number"
          min={0}
          max={60}
          inputMode="numeric"
          placeholder="e.g. 5"
          aria-invalid={Boolean(errors.minExperienceYears)}
          {...register("minExperienceYears")}
        />
      </Field>
    </div>
  );
}
