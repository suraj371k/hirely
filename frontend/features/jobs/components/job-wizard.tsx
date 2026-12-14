"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import {
  FormProvider,
  useForm,
  useFormState,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMyOrganization } from "@/features/organization/hooks";
import { getApiErrorMessage } from "../api";
import {
  JOBS_HOME_HREF,
  WIZARD_STEPS,
  type WizardStepKey,
} from "../constants";
import { useJob, useSaveJob } from "../hooks";
import { buildPayload, toFormValues } from "../mappers";
import {
  createDefaultValues,
  validateStep,
  type JobFormValues,
  type StepErrors,
} from "../schema";
import type { JobDetail } from "../types";
import ApplicationStep from "./steps/application-step";
import BasicsStep from "./steps/basics-step";
import DescriptionStep from "./steps/description-step";
import InterviewStep from "./steps/interview-step";
import RequirementsStep from "./steps/requirements-step";
import ReviewStep from "./review-step";

const REVIEW_INDEX = WIZARD_STEPS.length;

function StepComponents({
  step,
  errors,
}: {
  step: WizardStepKey;
  errors: StepErrors;
}) {
  switch (step) {
    case "basics":
      return <BasicsStep errors={errors} />;
    case "description":
      return <DescriptionStep errors={errors} />;
    case "requirements":
      return <RequirementsStep errors={errors} />;
    case "application":
      return <ApplicationStep errors={errors} />;
    case "interview":
      return <InterviewStep errors={errors} />;
  }
}

export default function JobWizard({
  initialJobId,
}: {
  initialJobId?: string;
}) {
  const router = useRouter();
  const methods = useForm<JobFormValues>({
    defaultValues: createDefaultValues(),
  });
  const { isDirty } = useFormState({ control: methods.control });

  const saveJob = useSaveJob();
  const { data: orgData } = useMyOrganization();
  const organizationName = orgData?.organization?.name ?? "";

  const {
    data: existing,
    isLoading: existingLoading,
    error: existingError,
  } = useJob(initialJobId);

  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState<StepErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | undefined>(initialJobId);
  const [job, setJob] = useState<JobDetail | null>(null);
  const [savedOnce, setSavedOnce] = useState(false);

  const hydratedRef = useRef(false);
  useEffect(() => {
    if (existing && !hydratedRef.current) {
      hydratedRef.current = true;
      methods.reset(toFormValues(existing.job));
      setJob(existing.job);
    }
  }, [existing, methods]);

  const isReview = stepIndex === REVIEW_INDEX;
  const currentStep = !isReview ? WIZARD_STEPS[stepIndex] : null;
  const isSaving = saveJob.isPending;

  async function persistStep(step: WizardStepKey) {
    const res = await saveJob.mutateAsync({
      id: jobId,
      data: buildPayload(step, methods.getValues()),
    });
    setJobId(res.job.id);
    setJob(res.job);
    setSavedOnce(true);
    return res.job;
  }

  async function handleContinue() {
    if (!currentStep || isSaving) return;
    setServerError(null);

    const stepErrors = validateStep(currentStep.key, methods.getValues());
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) return;

    try {
      await persistStep(currentStep.key);
      setStepIndex((i) => Math.min(i + 1, REVIEW_INDEX));
      setErrors({});
      window.scrollTo({ top: 0 });
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    }
  }

  async function handleSaveAndExit() {
    if (isSaving) return;
    setServerError(null);

    if (!currentStep) {
      router.push(JOBS_HOME_HREF);
      return;
    }

    try {
      await persistStep(currentStep.key);
      router.push(JOBS_HOME_HREF);
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    }
  }

  function goToStep(index: number) {
    setStepIndex(index);
    setErrors({});
    setServerError(null);
    window.scrollTo({ top: 0 });
  }

  function handleBack() {
    if (stepIndex === 0) {
      router.push(JOBS_HOME_HREF);
      return;
    }
    goToStep(stepIndex - 1);
  }

  if (initialJobId && existingLoading) {
    return (
      <div className="py-20 text-center text-[13px] text-zinc-500">
        Loading job...
      </div>
    );
  }

  if (initialJobId && existingError && !job) {
    return (
      <div className="space-y-4 py-10">
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] text-red-700"
        >
          {getApiErrorMessage(existingError)}
        </p>
        <Button
          asChild
          variant="outline"
          className="h-9 rounded-md border-zinc-300 text-[13px] font-medium shadow-none"
        >
          <Link href={JOBS_HOME_HREF}>Back to jobs</Link>
        </Button>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-5 flex items-center justify-between gap-3">
          {isReview ? (
            <button
              type="button"
              onClick={() => goToStep(REVIEW_INDEX - 1)}
              className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 transition-colors outline-none hover:text-zinc-800 focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
            >
              <ArrowLeft className="size-3.5" />
              Create job
            </button>
          ) : (
            <Link
              href={JOBS_HOME_HREF}
              className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 transition-colors hover:text-zinc-800"
            >
              <ArrowLeft className="size-3.5" />
              Jobs
            </Link>
          )}

          {!isReview && (
            <div className="flex items-center gap-3">
              {savedOnce && !isDirty ? (
                <span className="flex items-center gap-1 text-[12px] font-medium text-green-600">
                  <Check className="size-3.5" strokeWidth={3} />
                  Draft saved
                </span>
              ) : savedOnce ? (
                <span className="text-[12px] text-zinc-400">
                  Unsaved changes
                </span>
              ) : null}
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveAndExit}
                disabled={isSaving}
                className="h-8 rounded-md border-zinc-300 text-[12px] font-medium text-zinc-700 shadow-none"
              >
                {isSaving ? "Saving..." : "Save and exit"}
              </Button>
            </div>
          )}
        </div>

        {serverError && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] text-red-700"
          >
            {serverError}
          </p>
        )}

        {job?.status === "CLOSED" && (
          <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12px] text-amber-800">
            This job is closed and can no longer be edited.
          </p>
        )}

        {isReview ? (
          job ? (
            <ReviewStep
              job={job}
              organizationName={organizationName}
              onEditStep={(step) =>
                goToStep(WIZARD_STEPS.findIndex((s) => s.key === step))
              }
              onPublished={(published) => setJob(published)}
            />
          ) : (
            <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
              <p className="text-[13px] text-zinc-600">
                Save the job first, then review it here.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(0)}
                className="h-9 rounded-md border-zinc-300 text-[13px] font-medium shadow-none"
              >
                Back to the first step
              </Button>
            </div>
          )
        ) : (
          <div className="grid items-start gap-6 md:grid-cols-[13rem_1fr]">
            <div>
              <h1 className="text-[16px] font-semibold tracking-tight text-zinc-950">
                {initialJobId ? "Edit job" : "Create job"}
              </h1>
              {organizationName && (
                <p className="mt-0.5 text-[12px] text-zinc-500">
                  {organizationName}
                </p>
              )}

              <ol className="mt-4 flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
                {WIZARD_STEPS.map((step, index) => {
                  const isCurrent = index === stepIndex;
                  const isDone = index < stepIndex;
                  return (
                    <li key={step.key} className="shrink-0">
                      <button
                        type="button"
                        disabled={!isDone}
                        onClick={() => goToStep(index)}
                        aria-current={isCurrent ? "step" : undefined}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20",
                          isCurrent
                            ? "bg-blue-50 font-medium text-blue-700"
                            : isDone
                              ? "text-zinc-700 hover:bg-zinc-50"
                              : "cursor-default text-zinc-400",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-medium",
                            isCurrent || isDone
                              ? "bg-blue-600 text-white"
                              : "border border-zinc-300 bg-white text-zinc-500",
                          )}
                        >
                          {isDone ? (
                            <Check className="size-3" strokeWidth={3} />
                          ) : (
                            index + 1
                          )}
                        </span>
                        {step.label}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleContinue();
              }}
              className="rounded-xl border border-zinc-200 bg-white p-6"
            >
              <div className="border-b border-zinc-100 pb-4">
                <h2 className="text-[15px] font-semibold tracking-tight text-zinc-950">
                  {currentStep?.title}
                </h2>
                <p className="mt-1 text-[12px] text-zinc-500">
                  {currentStep?.description}
                </p>
              </div>

              <div className="py-5">
                {currentStep && (
                  <StepComponents step={currentStep.key} errors={errors} />
                )}
              </div>

              <div className="flex items-center justify-between border-t border-zinc-100 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  disabled={isSaving}
                  className="h-9 rounded-md border-zinc-300 text-[13px] font-medium text-zinc-700 shadow-none"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="h-9 rounded-md bg-[#2563EB] px-5 text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
                >
                  {isSaving
                    ? "Saving..."
                    : stepIndex === REVIEW_INDEX - 1
                      ? "Review job"
                      : "Continue"}
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </FormProvider>
  );
}
