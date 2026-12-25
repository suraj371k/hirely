"use client";

import { Check, FileText } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  EXPERIENCE_OPTIONS,
  NOTICE_PERIOD_OPTIONS,
  formatFileSize,
  optionLabel,
} from "../constants";
import type { PublicScreeningQuestion } from "@/features/jobs/public-types";
import type { ApplyFormValues } from "../schema";
import type { ResumeFile } from "../types";

function ReviewCard({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold text-zinc-950">{title}</h2>
        <button
          type="button"
          onClick={onEdit}
          className="text-[12px] font-medium text-blue-600 outline-none hover:text-blue-700 focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
        >
          Edit
        </button>
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] text-zinc-500">{label}</p>
      <p className="mt-0.5 truncate text-[12px] font-medium text-zinc-900">
        {value || "—"}
      </p>
    </div>
  );
}

export default function ReviewStep({
  values,
  questions,
  resume,
  consentError,
  onEditResume,
  onEditDetails,
  onConsentChange,
}: {
  values: ApplyFormValues;
  questions: PublicScreeningQuestion[];
  resume: ResumeFile | null;
  consentError: boolean;
  onEditResume: () => void;
  onEditDetails: () => void;
  onConsentChange: (checked: boolean) => void;
}) {
  return (
    <div className="space-y-4">
      <ReviewCard title="Resume" onEdit={onEditResume}>
        {resume ? (
          <div className="flex items-center gap-2.5">
            <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600">
              <Check className="size-2.5" strokeWidth={3} />
            </span>
            <div className="flex min-w-0 items-center gap-2">
              <FileText className="size-3.5 shrink-0 text-zinc-400" />
              <p className="truncate text-[12px] text-zinc-600">
                <span className="font-medium text-zinc-900">{resume.name}</span>
                {" · "}
                {formatFileSize(resume.size)}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-[12px] text-zinc-500">No resume attached.</p>
        )}
      </ReviewCard>

      <ReviewCard title="Candidate details" onEdit={onEditDetails}>
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          <ReviewItem label="Phone" value={values.phone} />
          <ReviewItem label="Current location" value={values.location} />
          <ReviewItem
            label="Total experience"
            value={optionLabel(EXPERIENCE_OPTIONS, values.experience)}
          />
          <ReviewItem
            label="Notice period"
            value={optionLabel(NOTICE_PERIOD_OPTIONS, values.noticePeriod)}
          />
          <ReviewItem
            label="LinkedIn"
            value={values.linkedinUrl.replace(/^https?:\/\/(www\.)?/i, "")}
          />
          <ReviewItem
            label="GitHub or portfolio"
            value={values.portfolioUrl.replace(/^https?:\/\/(www\.)?/i, "")}
          />
        </div>
      </ReviewCard>

      {questions.length > 0 && (
        <ReviewCard title="Screening questions" onEdit={onEditDetails}>
          <div className="space-y-3">
            {questions.map((question) => {
              const answer = (values.answers[question.id] ?? "").trim();
              const display =
                question.type === "YES_NO" && answer
                  ? answer === "no"
                    ? "No"
                    : "Yes"
                  : answer;

              return (
                <div key={question.id}>
                  <p className="text-[11px] leading-relaxed text-zinc-500">
                    {question.question}
                  </p>
                  <p className="mt-0.5 text-[12px] font-medium whitespace-pre-line text-zinc-900">
                    {display || "—"}
                  </p>
                </div>
              );
            })}
          </div>
        </ReviewCard>
      )}

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <div className="flex items-start gap-2.5">
          <Checkbox
            id="consent"
            aria-invalid={consentError || undefined}
            checked={values.consent}
            onCheckedChange={(checked) => onConsentChange(checked === true)}
            className="mt-0.5 border-zinc-300"
          />
          <Label
            htmlFor="consent"
            className="text-[12px] leading-relaxed font-normal text-zinc-600"
          >
            My resume will be analyzed by automated tools to help the hiring
            team review my application. A person makes the final decision.
          </Label>
        </div>
        {consentError && (
          <p role="alert" className="mt-2 text-[11px] text-red-500">
            Tick the box to submit your application.
          </p>
        )}
      </section>
    </div>
  );
}
