"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { ArrowLeft, Check } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/features/auth/utils/utils";
import { usePublicJob } from "@/features/jobs/public-hooks";
import { WORK_MODE_LABELS } from "@/features/jobs/constants";
import { APPLY_STEPS, FALLBACK_JOB } from "../constants";
import { useApplyToJob } from "../hook";
import { uploadResume } from "../resume-api";
import {
  ApplySchema,
  DETAILS_FIELDS,
  createApplyDefaults,
  validateAnswers,
  type ApplyFormValues,
} from "../schema";
import type {
  ApplyStepKey,
  JobSummary,
  ResumeFile,
  UploadingFile,
} from "../types";
import ApplyStepper from "./apply-stepper";
import DetailsStep from "./details-step";
import JobSummaryCard from "./job-summary-card";
import ResumeStep from "./resume-step";
import ReviewStep from "./review-step";
import SuccessScreen from "./success-screen";

export default function ApplyFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobSlug = searchParams.get("job") ?? "";
  const { data: jobData, isLoading: jobLoading } = usePublicJob(
    jobSlug || undefined,
  );
  const {
    mutate: submitApplication,
    isPending: isSubmitting,
    error: submitError,
    reset: resetSubmitError,
  } = useApplyToJob(jobSlug);

  // The employer's real screening questions for this job
  const questions = useMemo(
    () => jobData?.job.screeningQuestions ?? [],
    [jobData],
  );

  const [step, setStep] = useState<ApplyStepKey>("resume");
  const [resume, setResume] = useState<ResumeFile | null>(null);
  const [uploading, setUploading] = useState<UploadingFile | null>(null);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const methods = useForm<ApplyFormValues>({
    resolver: zodResolver(ApplySchema),
    defaultValues: createApplyDefaults(),
  });

  // Real upload to Cloudinary via the backend; progress comes from axios.
  async function handleFileSelected(file: File) {
    setResume(null);
    setResumeError(null);
    setUploading({ name: file.name, size: file.size, progress: 0 });
    try {
      const uploaded = await uploadResume(file, (percent) => {
        setUploading((prev) =>
          prev ? { ...prev, progress: Math.max(prev.progress, percent) } : prev,
        );
      });
      setResume({
        id: uploaded.id,
        name: uploaded.fileName,
        size: uploaded.sizeBytes,
      });
    } catch (err) {
      setResumeError(getErrorMessage(err));
    } finally {
      setUploading(null);
    }
  }

  const job: JobSummary = useMemo(() => {
    const detail = jobData?.job;
    if (!detail) return FALLBACK_JOB;
    return {
      title: detail.title,
      organizationName: detail.organization.name,
      meta:
        [
          detail.location,
          detail.workMode ? `(${WORK_MODE_LABELS[detail.workMode]})` : null,
        ]
          .filter(Boolean)
          .join(" ") || "—",
    };
  }, [jobData]);

  const backHref = jobSlug ? `/candidate/jobs/${jobSlug}` : "/candidate/jobs";

  function goTo(target: ApplyStepKey) {
    setStep(target);
    setResumeError(null);
    setConsentError(false);
    resetSubmitError();
    window.scrollTo({ top: 0 });
  }

  function handleContinue() {
    if (step === "resume") {
      if (uploading) return;
      if (!resume) {
        setResumeError("Attach a resume to continue.");
        return;
      }
      setDraftSaved(true);
      goTo("details");
      return;
    }

    if (step === "details") {
      if (jobLoading) return; // questions are not known yet

      void methods.trigger(DETAILS_FIELDS).then((valid) => {
        // Required/too-long answers depend on the job, so they are checked here
        methods.clearErrors("answers");
        const answerErrors = validateAnswers(
          questions,
          methods.getValues("answers"),
        );
        for (const [id, message] of Object.entries(answerErrors)) {
          methods.setError(`answers.${id}`, { type: "validate", message });
        }

        if (!valid || Object.keys(answerErrors).length > 0) return;
        setDraftSaved(true);
        goTo("review");
      });
    }
  }

  async function handleSubmit() {
    const valid = await methods.trigger("consent");
    if (!valid || !methods.getValues("consent")) {
      setConsentError(true);
      return;
    }
    setConsentError(false);

    const values = methods.getValues();
    submitApplication(
      {
        ...(resume?.id ? { resumeId: resume.id } : {}),
        phone: values.phone,
        location: values.location,
        experience: values.experience,
        noticePeriod: values.noticePeriod,
        answers: questions
          .map((question) => ({
            questionId: question.id,
            answer: (values.answers[question.id] ?? "").trim(),
          }))
          .filter((item) => item.answer),
      },
      {
        onSuccess: () => {
          setSubmitted(true);
          window.scrollTo({ top: 0 });
        },
      },
    );
  }

  function handleBack() {
    if (step === "review") {
      goTo("details");
    } else if (step === "details") {
      goTo("resume");
    } else {
      router.push(backHref);
    }
  }

  if (submitted) {
    return <SuccessScreen job={job} />;
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 transition-colors outline-none hover:text-zinc-800 focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
        >
          <ArrowLeft className="size-3.5" />
          Back to job
        </Link>

        {draftSaved && (
          <span className="inline-flex items-center gap-1 text-[12px] text-zinc-500">
            <Check className="size-3.5 text-green-600" strokeWidth={3} />
            Draft saved
          </span>
        )}
      </div>

      <div className="mt-4 space-y-4">
        <JobSummaryCard job={job} />

        <ApplyStepper current={step} onStepClick={goTo} />

        <FormProvider {...methods}>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (step === "review") void handleSubmit();
              else handleContinue();
            }}
          >
            {step === "resume" && (
              <ResumeStep
                resume={resume}
                uploading={uploading}
                error={resumeError}
                onFileSelected={(file) => {
                  void handleFileSelected(file);
                }}
                onSelectSaved={(saved) =>
                  setResume({
                    id: saved.id,
                    name: saved.fileName,
                    size: saved.sizeBytes,
                  })
                }
                onRemove={() => {
                  setResume(null);
                  setResumeError(null);
                }}
                onError={(message) => {
                  setResumeError(message);
                  if (message) setUploading(null);
                }}
              />
            )}

            {step === "details" && <DetailsStep questions={questions} />}

            {step === "review" && (
              <ReviewStep
                values={methods.getValues()}
                questions={questions}
                resume={resume}
                consentError={consentError}
                onEditResume={() => goTo("resume")}
                onEditDetails={() => goTo("details")}
                onConsentChange={(checked) => {
                  methods.setValue("consent", checked);
                  if (checked) setConsentError(false);
                }}
              />
            )}

            {submitError && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600"
              >
                {isAxiosError(submitError) &&
                submitError.response?.status === 401 ? (
                  <>
                    Please{" "}
                    <Link href="/login" className="font-medium underline">
                      log in
                    </Link>{" "}
                    with your candidate account to submit your application.
                  </>
                ) : (
                  getErrorMessage(submitError)
                )}
              </div>
            )}

            <div
              className={
                step === "resume"
                  ? "mt-4 flex items-center justify-end"
                  : "mt-4 flex items-center justify-between gap-3"
              }
            >
              {step !== "resume" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  className="h-9 rounded-md border-zinc-300 text-[13px] font-medium text-zinc-700 shadow-none"
                >
                  Back
                </Button>
              )}

              <Button
                type="submit"
                disabled={
                  (step === "resume" && Boolean(uploading)) ||
                  (step === "details" && jobLoading) ||
                  isSubmitting
                }
                className="h-9 rounded-md bg-[#2563EB] px-5 text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {step === "review"
                  ? isSubmitting
                    ? "Submitting..."
                    : "Submit application"
                  : "Continue"}
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>

      <p className="sr-only">
        Step {APPLY_STEPS.findIndex((s) => s.key === step) + 1} of{" "}
        {APPLY_STEPS.length}
      </p>
    </div>
  );
}
