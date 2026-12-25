"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  CalendarDays,
  Check,
  Clock,
  Link2,
  MapPin,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/features/auth/hooks";
import {
  APPLICATION_FIELD_LABELS,
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  QUESTION_TYPE_LABELS,
  REQUIREMENT_IMPORTANCE_LABELS,
  REQUIREMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
} from "../constants";
import { formatDate, formatPostedAgo, formatSalaryRange } from "../format";
import { getApiErrorMessage } from "../api";
import { usePublicJob } from "../public-hooks";

function BulletList({ text }: { text: string }) {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  return (
    <ul className="list-disc space-y-1.5 pl-4 text-[13px] leading-relaxed text-zinc-600 marker:text-zinc-400">
      {lines.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-[14px] font-semibold text-zinc-950">{title}</h2>
      {children}
    </section>
  );
}

export default function PublicJobDetail({ slug }: { slug: string }) {
  const { data, isLoading, error } = usePublicJob(slug);
  const { data: user } = useCurrentUser();
  const [copied, setCopied] = useState(false);

  const job = data?.job;

  const metaLine = useMemo(() => {
    if (!job) return [];
    return [
      job.location
        ? job.workMode
          ? `${job.location} · ${WORK_MODE_LABELS[job.workMode]}`
          : job.location
        : null,
      job.employmentType ? EMPLOYMENT_TYPE_LABELS[job.employmentType] : null,
      job.minExperienceYears != null
        ? `${job.minExperienceYears}+ years`
        : null,
      formatPostedAgo(job.publishedAt),
    ].filter(Boolean) as string[];
  }, [job]);

  if (isLoading) {
    return (
      <div className="py-20 text-center text-[13px] text-zinc-500">
        Loading job...
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-8 text-center">
          <h1 className="text-[18px] font-semibold text-zinc-950">
            Job not found
          </h1>
          <p className="text-[13px] text-zinc-500">
            {error
              ? getApiErrorMessage(error)
              : "This role may have closed or the link is incorrect."}
          </p>
          <Button
            asChild
            variant="outline"
            className="h-9 rounded-md border-zinc-300 text-[13px] font-medium shadow-none"
          >
            <Link href="/candidate/jobs">Browse open roles</Link>
          </Button>
        </div>
      </div>
    );
  }

  const salary = formatSalaryRange({
    min: job.salaryMin,
    max: job.salaryMax,
    currency: job.salaryCurrency,
    period: job.salaryPeriod,
  });

  const isLoggedIn = Boolean(user);
  const isCompany = user?.type === "COMPANY";

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <Link
          href="/candidate/jobs"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 transition-colors hover:text-zinc-800"
        >
          <ArrowLeft className="size-3.5" />
          All jobs
        </Link>

        <div className="mt-5">
          <p className="text-[12px] font-medium text-zinc-500">
            {job.organization.name}
          </p>
          <h1 className="mt-1 text-[24px] font-semibold tracking-tight text-zinc-950">
            {job.title}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-zinc-500">
            {job.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" />
                {job.location}
                {job.workMode ? ` · ${WORK_MODE_LABELS[job.workMode]}` : ""}
              </span>
            )}
            {job.employmentType && (
              <span className="inline-flex items-center gap-1">
                <Briefcase className="size-3.5" />
                {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
              </span>
            )}
            {job.minExperienceYears != null && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" />
                {job.minExperienceYears}+ years
              </span>
            )}
            {formatPostedAgo(job.publishedAt) && (
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-3.5" />
                {formatPostedAgo(job.publishedAt)}
              </span>
            )}
          </div>
          <p className="sr-only">{metaLine.join(" · ")}</p>

          {job.requirements.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {job.requirements.slice(0, 6).map((r, i) => (
                <span
                  key={i}
                  className="rounded-md bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-600"
                >
                  {r.name}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_19rem]">
          <div className="min-w-0 space-y-7">
            {job.aboutRole?.trim() && (
              <Section title="About the role">
                <p className="text-[13px] leading-relaxed whitespace-pre-line text-zinc-600">
                  {job.aboutRole}
                </p>
              </Section>
            )}

            {job.responsibilities?.trim() && (
              <Section title="What you'll do">
                <BulletList text={job.responsibilities} />
              </Section>
            )}

            {job.lookingFor?.trim() && (
              <Section title="What we're looking for">
                <BulletList text={job.lookingFor} />
              </Section>
            )}

            {job.benefits?.trim() && (
              <Section title="Benefits">
                <BulletList text={job.benefits} />
              </Section>
            )}

            {job.requirements.length > 0 && (
              <Section title="Requirements">
                <ul className="space-y-1.5">
                  {job.requirements.map((r, i) => (
                    <li
                      key={i}
                      className="flex flex-wrap items-center gap-2 text-[13px] text-zinc-700"
                    >
                      <span className="font-medium">{r.name}</span>
                      <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-700">
                        {REQUIREMENT_TYPE_LABELS[r.type]} (
                        {REQUIREMENT_IMPORTANCE_LABELS[r.importance]})
                      </span>
                    </li>
                  ))}
                </ul>
                {job.minExperienceYears != null && (
                  <p className="mt-2 text-[12px] text-zinc-500">
                    Minimum {job.minExperienceYears} years experience ·
                    Highlight candidates missing a must-have
                  </p>
                )}
              </Section>
            )}

            <Section title="How to apply">
              <div className="space-y-3">
                {job.candidateFields.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
                      Application fields
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {job.candidateFields.map((f) => (
                        <span
                          key={f.field}
                          className="rounded-md bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-600"
                        >
                          {APPLICATION_FIELD_LABELS[f.field]}
                          {f.required ? " (required)" : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {job.screeningQuestions.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
                      Screening questions
                    </p>
                    <ul className="mt-1.5 space-y-1.5">
                      {job.screeningQuestions.map((q, i) => (
                        <li key={i} className="text-[13px] text-zinc-700">
                          {q.question}
                          <span className="ml-2 text-[11px] text-zinc-400">
                            {QUESTION_TYPE_LABELS[q.type]}
                            {q.required ? " · Required" : ""}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Section>
          </div>

          <aside className="rounded-xl border border-zinc-200 bg-white p-5 lg:sticky lg:top-20">
            {isCompany ? (
              <div className="space-y-3">
                <Button
                  type="button"
                  disabled
                  className="h-10 w-full rounded-md bg-[#2563EB] text-[13px] font-medium text-white shadow-none disabled:bg-zinc-200 disabled:text-zinc-400"
                >
                  Employer view
                </Button>
                <p className="text-center text-[11px] text-zinc-500">
                  You are viewing this as the hiring team. Candidates see the
                  Apply button here.
                </p>
              </div>
            ) : isLoggedIn ? (
              <div className="space-y-3">
                <Button
                  asChild
                  className="h-10 w-full rounded-md bg-[#2563EB] text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
                >
                  <Link href={`/candidate/apply?job=${encodeURIComponent(slug)}`}>
                    Apply now
                  </Link>
                </Button>
                {job.closingDate && (
                  <p className="text-center text-[11px] text-zinc-500">
                    Closes {formatDate(job.closingDate)}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <Button
                  asChild
                  className="h-10 w-full rounded-md bg-[#2563EB] text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
                >
                  <Link
                    href={`/login?next=${encodeURIComponent(`/candidate/jobs/${slug}`)}`}
                  >
                    Apply now
                  </Link>
                </Button>
                {job.closingDate && (
                  <p className="text-center text-[11px] text-zinc-500">
                    Closes {formatDate(job.closingDate)}
                  </p>
                )}
                <p className="text-center text-[11px] text-zinc-500">
                  You&apos;ll need a candidate account to apply.
                </p>
              </div>
            )}

            <div className="mt-5 space-y-2.5 border-t border-zinc-100 pt-4 text-[12px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">Department</span>
                <span className="font-medium text-zinc-900">
                  {job.department ? DEPARTMENT_LABELS[job.department] : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">Location</span>
                <span className="font-medium text-zinc-900">
                  {[
                    job.location,
                    job.workMode ? `(${WORK_MODE_LABELS[job.workMode]})` : null,
                  ]
                    .filter(Boolean)
                    .join(" ") || "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">Employment type</span>
                <span className="font-medium text-zinc-900">
                  {job.employmentType
                    ? EMPLOYMENT_TYPE_LABELS[job.employmentType]
                    : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">Salary range</span>
                <span className="font-medium text-zinc-900">
                  {salary ?? "—"}
                </span>
              </div>
              {job.openings > 1 && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-zinc-500">Openings</span>
                  <span className="font-medium text-zinc-900">
                    {job.openings}
                  </span>
                </div>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleCopyLink}
              className="mt-5 h-9 w-full rounded-md border-zinc-300 text-[12px] font-medium text-zinc-700 shadow-none"
            >
              {copied ? (
                <>
                  <Check className="text-green-600" />
                  Link copied
                </>
              ) : (
                <>
                  <Link2 />
                  Copy job link
                </>
              )}
            </Button>
          </aside>
        </div>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-5 text-[11px] text-zinc-400">
          <span>{job.organization.name} · Careers</span>
          <span>Powered by Hirely</span>
        </footer>
      </main>
    </div>
  );
}
