"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrganizationMembers } from "@/features/organization/hooks";
import { REMINDER_OPTIONS } from "../../constants";
import type { JobFormValues, StepErrors } from "../../schema";
import {
  Field,
  FieldError,
  Switch,
  TextArea,
  TextInput,
  toggleInList,
  ToggleChip,
} from "../form-ui";

const roleLabels: Record<string, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  INTERVIEWER: "Interviewer",
};

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function InterviewStep({ errors }: { errors: StepErrors }) {
  const { register, control, setValue } = useFormContext<JobFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "rubric",
  });

  const { data: membersData, isLoading: membersLoading } =
    useOrganizationMembers();
  const members = membersData?.members ?? [];

  const liveCodingEnabled = useWatch({ control, name: "liveCodingEnabled" });
  const reminderHoursBefore = useWatch({
    control,
    name: "reminderHoursBefore",
  });
  const interviewerMembershipIds = useWatch({
    control,
    name: "interviewerMembershipIds",
  });
  const rubric = useWatch({ control, name: "rubric" });
  const rubricTotal = rubric.reduce(
    (sum, c) => sum + (/^\d+$/.test(c.weight.trim()) ? Number(c.weight) : 0),
    0,
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Interview duration (minutes)"
          htmlFor="interviewDurationMinutes"
          error={errors.interviewDurationMinutes}
        >
          <TextInput
            id="interviewDurationMinutes"
            type="number"
            min={5}
            max={480}
            inputMode="numeric"
            aria-invalid={Boolean(errors.interviewDurationMinutes)}
            {...register("interviewDurationMinutes")}
          />
        </Field>

        <div className="space-y-1.5">
          <span className="text-[12px] font-medium text-zinc-900">
            Live coding
          </span>
          <div className="flex h-9 items-center gap-2.5">
            <Switch
              checked={liveCodingEnabled}
              onChange={(checked) =>
                setValue("liveCodingEnabled", checked, { shouldDirty: true })
              }
              label="Enable live coding"
            />
            <span className="text-[12px] text-zinc-600">
              {liveCodingEnabled ? "Enabled" : "Disabled"}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-[13px] font-medium text-zinc-900">
            Interviewers
          </h3>
          <p className="text-[11px] text-zinc-500">
            Pick who runs the interview. At least one is required to publish.
          </p>
        </div>

        {membersLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-11 w-full rounded-md" />
            <Skeleton className="h-11 w-full rounded-md" />
          </div>
        ) : members.length === 0 ? (
          <p className="text-[12px] text-zinc-500">
            No team members found in your organization yet.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-md border border-zinc-200">
            {members.map((member) => {
              const checked = interviewerMembershipIds.includes(
                member.membershipId,
              );
              return (
                <li key={member.membershipId}>
                  <label
                    htmlFor={`interviewer-${member.membershipId}`}
                    className="flex cursor-pointer items-center gap-3 px-3 py-2.5"
                  >
                    <Checkbox
                      id={`interviewer-${member.membershipId}`}
                      checked={checked}
                      onCheckedChange={() =>
                        setValue(
                          "interviewerMembershipIds",
                          toggleInList(
                            interviewerMembershipIds,
                            member.membershipId,
                          ),
                          { shouldDirty: true },
                        )
                      }
                      aria-label={`Select ${member.name} as interviewer`}
                    />
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-zinc-100 text-[11px] font-medium text-zinc-700">
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate text-[13px] font-medium text-zinc-900">
                        {member.name}
                      </span>
                      <span className="block truncate text-[11px] text-zinc-500">
                        {member.email}
                      </span>
                    </span>
                    <span className="ml-auto shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                      {roleLabels[member.role] ?? member.role}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}

        <FieldError message={errors.interviewerMembershipIds} />
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-[13px] font-medium text-zinc-900">Reminders</h3>
          <p className="text-[11px] text-zinc-500">
            Send candidates a reminder this long before the interview.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {REMINDER_OPTIONS.map((hours) => (
            <ToggleChip
              key={hours}
              selected={reminderHoursBefore.includes(String(hours))}
              onClick={() =>
                setValue(
                  "reminderHoursBefore",
                  toggleInList(reminderHoursBefore, String(hours)),
                  { shouldDirty: true },
                )
              }
            >
              {hours}h before
            </ToggleChip>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[13px] font-medium text-zinc-900">
              Evaluation rubric
            </h3>
            <p className="text-[11px] text-zinc-500">
              Criteria interviewers score. Weights must total 100%.
            </p>
          </div>
          <p
            className={`shrink-0 text-[12px] font-medium ${
              rubricTotal === 100 ? "text-green-600" : "text-zinc-500"
            }`}
          >
            {rubricTotal}% total
          </p>
        </div>

        <ul className="space-y-2">
          {fields.map((field, index) => {
            const nameError = errors[`rubric.${index}.name`];
            const weightError = errors[`rubric.${index}.weight`];
            const descriptionError = errors[`rubric.${index}.description`];
            return (
              <li
                key={field.id}
                className="space-y-2 rounded-md border border-zinc-200 bg-zinc-50/60 p-3"
              >
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <TextInput
                      placeholder="e.g. Problem solving"
                      aria-label={`Criterion ${index + 1} name`}
                      aria-invalid={Boolean(nameError)}
                      {...register(`rubric.${index}.name`)}
                    />
                    <FieldError message={nameError} />
                  </div>
                  <div className="w-24 shrink-0 space-y-1">
                    <div className="relative">
                      <TextInput
                        type="number"
                        min={1}
                        max={100}
                        inputMode="numeric"
                        placeholder="%"
                        aria-label={`Criterion ${index + 1} weight`}
                        aria-invalid={Boolean(weightError)}
                        className="pr-7"
                        {...register(`rubric.${index}.weight`)}
                      />
                      <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[12px] text-zinc-400">
                        %
                      </span>
                    </div>
                    <FieldError message={weightError} />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove criterion ${index + 1}`}
                    onClick={() => remove(index)}
                    className="shrink-0 text-zinc-400 hover:text-red-600"
                  >
                    <Trash2 />
                  </Button>
                </div>
                <div className="space-y-1">
                  <TextArea
                    rows={2}
                    placeholder="What does a strong performance look like? (optional)"
                    aria-label={`Criterion ${index + 1} description`}
                    aria-invalid={Boolean(descriptionError)}
                    className="min-h-0"
                    {...register(`rubric.${index}.description`)}
                  />
                  <FieldError message={descriptionError} />
                </div>
              </li>
            );
          })}
        </ul>

        <FieldError message={errors.rubric} />

        <Button
          type="button"
          variant="outline"
          onClick={() =>
            append({ name: "", description: "", weight: "" })
          }
          disabled={fields.length >= 15}
          className="h-8 rounded-md border-zinc-300 text-[12px] font-medium text-zinc-700 shadow-none"
        >
          <Plus />
          Add criterion
        </Button>
      </div>
    </div>
  );
}
