"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  APPLICATION_FIELD_LABELS,
  QUESTION_TYPES,
  QUESTION_TYPE_LABELS,
} from "../../constants";
import type { JobFormValues, StepErrors } from "../../schema";
import {
  FieldError,
  Select,
  Switch,
  TextArea,
  TextInput,
} from "../form-ui";

export default function ApplicationStep({ errors }: { errors: StepErrors }) {
  const { register, control, setValue, watch } =
    useFormContext<JobFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "screeningQuestions",
  });
  const candidateFields = useWatch({ control, name: "candidateFields" });

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div>
          <h3 className="text-[13px] font-medium text-zinc-900">
            Screening questions
          </h3>
          <p className="text-[11px] text-zinc-500">
            Ask a few questions to filter applications. Candidates are never
            auto-rejected by their answers.
          </p>
        </div>

        <ul className="space-y-3">
          {fields.map((field, index) => {
            const type = watch(`screeningQuestions.${index}.type`);
            const questionError =
              errors[`screeningQuestions.${index}.question`];
            const optionsError =
              errors[`screeningQuestions.${index}.optionsText`];
            return (
              <li
                key={field.id}
                className="space-y-3 rounded-md border border-zinc-200 bg-zinc-50/60 p-3"
              >
                <TextInput
                  placeholder="e.g. Why do you want to work at our company?"
                  aria-label={`Question ${index + 1}`}
                  aria-invalid={Boolean(questionError)}
                  {...register(`screeningQuestions.${index}.question`)}
                />
                <FieldError message={questionError} />

                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-44">
                    <Select
                      aria-label={`Question ${index + 1} type`}
                      {...register(`screeningQuestions.${index}.type`)}
                    >
                      {QUESTION_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {QUESTION_TYPE_LABELS[t]}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <label className="flex items-center gap-2 text-[12px] font-medium text-zinc-700">
                    <Switch
                      checked={watch(`screeningQuestions.${index}.required`)}
                      onChange={(checked) =>
                        setValue(`screeningQuestions.${index}.required`, checked, {
                          shouldDirty: true,
                        })
                      }
                      label={`Question ${index + 1} required`}
                    />
                    Required
                  </label>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove question ${index + 1}`}
                    onClick={() => remove(index)}
                    className="ml-auto text-zinc-400 hover:text-red-600"
                  >
                    <Trash2 />
                  </Button>
                </div>

                {type === "MULTIPLE_CHOICE" && (
                  <div className="space-y-1.5">
                    <TextArea
                      rows={3}
                      placeholder={"One option per line\nOption A\nOption B"}
                      aria-label={`Question ${index + 1} options`}
                      aria-invalid={Boolean(optionsError)}
                      {...register(`screeningQuestions.${index}.optionsText`)}
                    />
                    <FieldError message={optionsError} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <FieldError message={errors.screeningQuestions} />

        <Button
          type="button"
          variant="outline"
          onClick={() =>
            append({ question: "", type: "TEXT", optionsText: "", required: false })
          }
          disabled={fields.length >= 20}
          className="h-8 rounded-md border-zinc-300 text-[12px] font-medium text-zinc-700 shadow-none"
        >
          <Plus />
          Add question
        </Button>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-[13px] font-medium text-zinc-900">
            Candidate fields
          </h3>
          <p className="text-[11px] text-zinc-500">
            Choose which fields appear on the application form.
          </p>
        </div>

        <ul className="divide-y divide-zinc-100 rounded-md border border-zinc-200">
          {candidateFields.map((row, index) => (
            <li
              key={row.field}
              className="flex items-center gap-3 px-3 py-2.5"
            >
              <Switch
                checked={row.enabled}
                onChange={(checked) =>
                  setValue(`candidateFields.${index}.enabled`, checked, {
                    shouldDirty: true,
                  })
                }
                label={`Show ${APPLICATION_FIELD_LABELS[row.field]}`}
              />
              <span
                className={
                  row.enabled
                    ? "text-[13px] font-medium text-zinc-900"
                    : "text-[13px] text-zinc-500"
                }
              >
                {APPLICATION_FIELD_LABELS[row.field]}
              </span>

              {row.enabled && (
                <label className="ml-auto flex items-center gap-2 text-[12px] text-zinc-600">
                  <Checkbox
                    checked={row.required}
                    onCheckedChange={(checked) =>
                      setValue(
                        `candidateFields.${index}.required`,
                        checked === true,
                        { shouldDirty: true },
                      )
                    }
                    aria-label={`${APPLICATION_FIELD_LABELS[row.field]} required`}
                  />
                  Required
                </label>
              )}
            </li>
          ))}
        </ul>

        <FieldError message={errors.candidateFields} />
      </div>
    </div>
  );
}
