import type { JobSummary } from "../types";

export default function JobSummaryCard({ job }: { job: JobSummary }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-[12px] font-semibold text-zinc-700"
      >
        {job.organizationName.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold text-zinc-950">
          {job.title}
        </p>
        <p className="truncate text-[11px] text-zinc-500">
          {job.organizationName} · {job.meta}
        </p>
      </div>
    </div>
  );
}
