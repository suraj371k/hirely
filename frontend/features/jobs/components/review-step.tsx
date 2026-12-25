"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "../api";
import {
  APPLICATION_FIELD_LABELS,
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  REQUIREMENT_IMPORTANCE_LABELS,
  REQUIREMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
  type WizardStepKey,
} from "../constants";
import {
  formatDate,
  formatReminders,
  formatSalaryRange,
} from "../format";
import { usePublishJob } from "../hooks";
import type { JobDetail } from "../types";

function SectionCard({
  index,
  title,
  onEdit,
  children,
}: {
  index: number;
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold text-zinc-950">
          {index}. {title}
        </h2>
        <button
          type="button"
          onClick={onEdit}
          className="text-[12px] font-medium text-blue-600 outline-none hover:text-blue-700 focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
        >
          Edit
        </button>
      </div>
      {children}
    </section>
  );
}

function DetailGrid({ children }: { children: React.ReactNode }) {
  return <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{children}</dl>;
}

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] text-zinc-500">{label}</dt>
      <dd className="mt-0.5 truncate text-[13px] font-medium text-zinc-900">
        {children}
      </dd>
    </div>
  );
}

const dash = "—";

export default function ReviewStep({
  job,
  organizationName,
  onEditStep,
  onPublished,
}: {
  job: JobDetail;
  organizationName: string;
  onEditStep: (step: WizardStepKey) => void;
  onPublished: (job: JobDetail) => void;
}) {
  const publishJob = usePublishJob();
  const [error, setError] = useState<string | null>(null);

  const isPublished = job.status === "PUBLISHED";
  const readiness = job.readiness;
  const salary = formatSalaryRange({
    min: job.salaryMin,
    max: job.salaryMax,
    currency: job.salaryCurrency,
    period: job.salaryPeriod,
  });
  const requiredQuestions = job.screeningQuestions.filter(
    (q) => q.required,
  ).length;
  const rubricTotal = job.rubric.reduce((sum, c) => sum + c.weight, 0);
  const descriptionSections = [
    { label: "About the role", filled: Boolean(job.aboutRole?.trim()) },
    { label: "What you'll do", filled: Boolean(job.responsibilities?.trim()) },
    {
      label: "What we're looking for",
      filled: Boolean(job.lookingFor?.trim()),
    },
    { label: "Benefits", filled: Boolean(job.benefits?.trim()) },
  ].filter((s) => s.filled);

  async function handlePublish() {
    setError(null);
    try {
      const res = await publishJob.mutateAsync(job.id);
      onPublished(res.job);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-zinc-950">
          Review and publish
        </h1>
        <p className="mt-1 text-[12px] text-zinc-500">
          {job.title} · {organizationName}
        </p>
      </div>

      {isPublished ? (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3.5 py-2.5 text-[12px] font-medium text-green-700">
          <CircleCheck className="size-4 shrink-0" />
          This job is published
          {job.slug ? (
            <span className="font-normal text-green-600">· /{job.slug}</span>
          ) : null}
        </div>
      ) : readiness.ready ? (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3.5 py-2.5 text-[12px] font-medium text-green-700">
          <CircleCheck className="size-4 shrink-0" />
          All required fields complete
        </div>
      ) : (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12px] text-amber-800">
          <CircleAlert className="mt-px size-4 shrink-0" />
          <span>
            <span className="font-medium">
              {readiness.readySections} of {readiness.totalSections} sections
              ready.
            </span>{" "}
            Complete the missing fields to publish this job.
          </span>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] text-red-700"
        >
          {error}
        </p>
      )}

      <SectionCard index={1} title="Basics" onEdit={() => onEditStep("basics")}>
        <DetailGrid>
          <Detail label="Job title">{job.title || dash}</Detail>
          <Detail label="Department">
            {job.department ? DEPARTMENT_LABELS[job.department] : dash}
          </Detail>
          <Detail label="Location & work mode">
            {[job.location, job.workMode ? WORK_MODE_LABELS[job.workMode] : null]
              .filter(Boolean)
              .join(" · ") || dash}
          </Detail>
          <Detail label="Employment & openings">
            {[
              job.employmentType
                ? EMPLOYMENT_TYPE_LABELS[job.employmentType]
                : null,
              job.openings >= 1
                ? `${job.openings} opening${job.openings === 1 ? "" : "s"}`
                : null,
            ]
              .filter(Boolean)
              .join(" · ") || dash}
          </Detail>
          <Detail label="Salary range">{salary ?? dash}</Detail>
          <Detail label="Closing date">{formatDate(job.closingDate) ?? dash}</Detail>
        </DetailGrid>
      </SectionCard>

      <SectionCard
        index={2}
        title="Description"
        onEdit={() => onEditStep("description")}
      >
        {job.aboutRole?.trim() ? (
          <>
            <p className="line-clamp-3 text-[13px] leading-relaxed text-zinc-600">
              {job.aboutRole}
            </p>
            {descriptionSections.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {descriptionSections.map((s) => (
                  <span
                    key={s.label}
                    className="rounded-md bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-600"
                  >
                    {s.label}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="text-[13px] text-zinc-500">No description yet.</p>
        )}
      </SectionCard>

      <SectionCard
        index={3}
        title="Requirements (AI screening)"
        onEdit={() => onEditStep("requirements")}
      >
        {job.requirements.length > 0 ? (
          <>
            <div className="flex flex-wrap gap-1.5">
              {job.requirements.map((r) => (
                <span
                  key={r.id}
                  className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700"
                >
                  {r.name} · {REQUIREMENT_TYPE_LABELS[r.type]} (
                  {REQUIREMENT_IMPORTANCE_LABELS[r.importance]})
                </span>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-zinc-500">
              {job.minExperienceYears != null
                ? `Minimum ${job.minExperienceYears} years experience · `
                : ""}
              Highlight candidates missing a must-have
            </p>
          </>
        ) : (
          <p className="text-[13px] text-zinc-500">No requirements yet.</p>
        )}
      </SectionCard>

      <SectionCard
        index={4}
        title="Application"
        onEdit={() => onEditStep("application")}
      >
        <DetailGrid>
          <Detail label="Screening questions">
            {job.screeningQuestions.length === 0
              ? "None"
              : `${job.screeningQuestions.length} question${job.screeningQuestions.length === 1 ? "" : "s"} (${requiredQuestions} required)`}
          </Detail>
          <Detail label="Candidate fields">
            {job.candidateFields.length === 0
              ? "None"
              : job.candidateFields
                  .map(
                    (f) =>
                      `${APPLICATION_FIELD_LABELS[f.field]}${f.required ? " (required)" : ""}`,
                  )
                  .join(", ")}
          </Detail>
        </DetailGrid>
      </SectionCard>

      <SectionCard
        index={5}
        title="Interview plan"
        onEdit={() => onEditStep("interview")}
      >
        <DetailGrid>
          <Detail label="Format">
            {job.interviewDurationMinutes
              ? `${job.interviewDurationMinutes} min${job.liveCodingEnabled ? " · Live coding enabled" : ""}`
              : dash}
          </Detail>
          <Detail label="Interviewers">
            {job.interviewers.length === 0
              ? dash
              : job.interviewers.map((i) => i.name).join(", ")}
          </Detail>
          <Detail label="Evaluation rubric">
            {job.rubric.length === 0
              ? dash
              : `${job.rubric.length} criteri${job.rubric.length === 1 ? "on" : "a"} (${rubricTotal}% total)`}
          </Detail>
          <Detail label="Reminders">
            {formatReminders(job.reminderHoursBefore)}
          </Detail>
        </DetailGrid>
      </SectionCard>

      <div className="flex items-center justify-between pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={() => onEditStep("interview")}
          className="h-9 rounded-md border-zinc-300 text-[13px] font-medium text-zinc-700 shadow-none"
        >
          Back
        </Button>

        {isPublished ? (
          <Button
            asChild
            className="h-9 rounded-md bg-[#2563EB] px-5 text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
          >
            <Link href="/admin/jobs">View jobs</Link>
          </Button>
        ) : (
          <Button
            type="button"
            onClick={handlePublish}
            disabled={!readiness.ready || publishJob.isPending}
            className="h-9 rounded-md bg-[#2563EB] px-5 text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8] disabled:bg-zinc-200 disabled:text-zinc-400"
          >
            {publishJob.isPending ? "Publishing..." : "Publish job"}
          </Button>
        )}
      </div>
    </div>
  );
}
