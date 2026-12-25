import Link from "next/link";
import { ArrowRight, Briefcase, Clock, MapPin } from "lucide-react";

import {
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
} from "../constants";
import { formatDate, formatSalaryRange } from "../format";
import type { PublicJobSummary } from "../public-types";

export default function PublicJobCard({ job }: { job: PublicJobSummary }) {
  const meta = [
    job.location
      ? job.workMode
        ? `${job.location} · ${WORK_MODE_LABELS[job.workMode]}`
        : job.location
      : null,
    job.employmentType ? EMPLOYMENT_TYPE_LABELS[job.employmentType] : null,
  ].filter(Boolean);

  const salary = formatSalaryRange({
    min: job.salaryMin,
    max: job.salaryMax,
    currency: job.salaryCurrency,
    period: job.salaryPeriod,
  });

  const href = job.slug ? `/candidate/jobs/${job.slug}` : "#";

  return (
    <Link
      href={href}
      aria-disabled={!job.slug}
      className="group flex items-start gap-4 rounded-xl border border-zinc-200 bg-white p-5 outline-none transition-shadow hover:shadow-[0_2px_8px_rgba(16,24,40,0.06)] focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-[12px] font-semibold text-zinc-600"
      >
        {job.organization.name.charAt(0).toUpperCase()}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-semibold text-zinc-950 group-hover:underline">
            {job.title}
          </span>
          <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700">
            Open
          </span>
        </span>

        <span className="mt-0.5 block text-[12px] text-zinc-500">
          {job.organization.name}
          {meta.length > 0 ? ` · ${meta.join(" · ")}` : ""}
        </span>

        {job.requirements.length > 0 && (
          <span className="mt-2.5 flex flex-wrap gap-1.5">
            {job.requirements.slice(0, 5).map((r, i) => (
              <span
                key={i}
                className="rounded-md bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-600"
              >
                {r.name}
              </span>
            ))}
            {job.requirements.length > 5 && (
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-500">
                +{job.requirements.length - 5} more
              </span>
            )}
          </span>
        )}

        <span className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-400">
          {salary && <span>{salary}</span>}
          {job.minExperienceYears != null && (
            <span className="inline-flex items-center gap-1">
              <Briefcase className="size-3" />
              {job.minExperienceYears}+ years
            </span>
          )}
          {job.closingDate && (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" />
              Closes {formatDate(job.closingDate)}
            </span>
          )}
          {job.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" />
              {job.location}
            </span>
          )}
        </span>
      </span>

      <ArrowRight className="mt-1 size-4 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-500" />
    </Link>
  );
}
