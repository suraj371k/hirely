"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Pencil,
  Plus,
  Rocket,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useOrganizationMembers } from "@/features/organization/hooks";
import {
  DEPARTMENTS,
  DEPARTMENT_LABELS,
  type Department,
  type JobStatus,
} from "../constants";
import { formatDate } from "../format";
import { getApiErrorMessage, getReadinessMissing } from "../api";
import { useCloseJob, useDeleteJob, useJobs, usePublishJob } from "../hooks";
import type { JobListItem } from "../types";
import { Select, TextInput } from "./form-ui";

const PAGE_LIMIT = 20;

const TABS: { value: JobStatus; label: string }[] = [
  { value: "PUBLISHED", label: "Open" },
  { value: "DRAFT", label: "Draft" },
  { value: "CLOSED", label: "Closed" },
];

const STATUS_STYLES: Record<JobStatus, string> = {
  DRAFT: "bg-zinc-100 text-zinc-600",
  PUBLISHED: "bg-green-50 text-green-700",
  CLOSED: "bg-red-50 text-red-600",
};

const STATUS_LABELS: Record<JobStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Open",
  CLOSED: "Closed",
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

function JobRow({
  job,
  ownerName,
  onPublish,
  onClose,
  onDelete,
  busy,
}: {
  job: JobListItem;
  ownerName?: string;
  onPublish: (job: JobListItem) => void;
  onClose: (job: JobListItem) => void;
  onDelete: (job: JobListItem) => void;
  busy: boolean;
}) {
  const subtitle = [
    job.department ? DEPARTMENT_LABELS[job.department] : null,
    job.location,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <tr className="transition-colors hover:bg-zinc-50/70">
      <td className="px-4 py-3.5">
        <Link
          href={`/admin/jobs/${job.id}/edit`}
          className="block truncate text-[13px] font-semibold text-zinc-950 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
        >
          {job.title}
        </Link>
        {subtitle && (
          <p className="mt-0.5 truncate text-[11px] text-zinc-500">{subtitle}</p>
        )}
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap">
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px] font-medium",
            STATUS_STYLES[job.status],
          )}
        >
          {STATUS_LABELS[job.status]}
        </span>
      </td>

      {/* TODO: backend has no applications pipeline yet — wire real counts when it exists */}
      <td className="px-4 py-3.5 text-[13px] text-zinc-400">—</td>
      <td className="px-4 py-3.5 text-[13px] text-zinc-400">—</td>
      <td className="px-4 py-3.5 text-[13px] text-zinc-400">—</td>

      <td className="px-4 py-3.5 text-[13px] whitespace-nowrap text-zinc-700">
        {formatDate(job.closingDate) ?? "—"}
      </td>

      <td className="px-4 py-3.5">
        {ownerName ? (
          <Avatar className="size-7" title={ownerName}>
            <AvatarFallback className="bg-zinc-100 text-[10px] font-medium text-zinc-600">
              {getInitials(ownerName)}
            </AvatarFallback>
          </Avatar>
        ) : (
          <span className="text-[13px] text-zinc-400">—</span>
        )}
      </td>

      <td className="px-4 py-3.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${job.title}`}
              disabled={busy}
              className="text-zinc-500"
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/admin/jobs/${job.id}/edit`}>
                <Pencil className="size-3.5" />
                {job.status === "DRAFT" ? "Continue editing" : "Edit job"}
              </Link>
            </DropdownMenuItem>
            {job.status === "DRAFT" && (
              <DropdownMenuItem onSelect={() => onPublish(job)}>
                <Rocket className="size-3.5" />
                Publish job
              </DropdownMenuItem>
            )}
            {job.status === "PUBLISHED" && (
              <DropdownMenuItem onSelect={() => onClose(job)}>
                <X className="size-3.5" />
                Close job
              </DropdownMenuItem>
            )}
            {job.status !== "PUBLISHED" && (
              <DropdownMenuItem
                onSelect={() => onDelete(job)}
                className="text-red-600 focus:text-red-600"
              >
                <Trash2 className="size-3.5" />
                Delete job
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
}

export default function JobsList() {
  const [tab, setTab] = useState<JobStatus>("PUBLISHED");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<Department | "">("");
  const [location, setLocation] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, error, refetch } = useJobs({
    status: tab,
    ...(department ? { department } : {}),
    ...(location ? { location } : {}),
    ...(ownerId ? { ownerId } : {}),
    ...(search ? { search } : {}),
    page,
    limit: PAGE_LIMIT,
  });

  // Tab counts + heading total (limit=1, only `total` is used)
  const publishedCount = useJobs({ status: "PUBLISHED", limit: 1 });
  const draftCount = useJobs({ status: "DRAFT", limit: 1 });
  const closedCount = useJobs({ status: "CLOSED", limit: 1 });
  const counts: Record<JobStatus, number | undefined> = {
    PUBLISHED: publishedCount.data?.total,
    DRAFT: draftCount.data?.total,
    CLOSED: closedCount.data?.total,
  };
  const totalJobs =
    counts.PUBLISHED != null &&
    counts.DRAFT != null &&
    counts.CLOSED != null
      ? counts.PUBLISHED + counts.DRAFT + counts.CLOSED
      : undefined;

  // Location filter options: distinct locations across the org's jobs
  const allJobs = useJobs({ limit: 100 });
  const locationOptions = useMemo(() => {
    const seen = new Set<string>();
    for (const job of allJobs.data?.items ?? []) {
      const loc = job.location?.trim();
      if (loc) seen.add(loc);
    }
    return [...seen].sort();
  }, [allJobs.data]);

  const { data: membersData } = useOrganizationMembers();
  const members = useMemo(
    () => membersData?.members ?? [],
    [membersData],
  );
  const ownerNameByUserId = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of members) map.set(m.userId, m.name);
    return map;
  }, [members]);

  const publishJob = usePublishJob();
  const closeJob = useCloseJob();
  const deleteJob = useDeleteJob();
  const busy =
    publishJob.isPending || closeJob.isPending || deleteJob.isPending;

  function resetPage() {
    setPage(1);
  }

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setDepartment("");
    setLocation("");
    setOwnerId("");
    setPage(1);
  }

  const hasFilters = Boolean(
    search || department || location || ownerId,
  );

  async function handlePublish(job: JobListItem) {
    setActionError(null);
    try {
      await publishJob.mutateAsync(job.id);
    } catch (err) {
      const missing = getReadinessMissing(err);
      setActionError(
        missing.length > 0
          ? `Can't publish "${job.title}" yet — missing: ${missing.join(", ")}. Open the job to complete it.`
          : getApiErrorMessage(err),
      );
    }
  }

  async function handleClose(job: JobListItem) {
    setActionError(null);
    try {
      await closeJob.mutateAsync(job.id);
    } catch (err) {
      setActionError(getApiErrorMessage(err));
    }
  }

  async function handleDelete(job: JobListItem) {
    if (!window.confirm(`Delete "${job.title}"? This cannot be undone.`)) {
      return;
    }
    setActionError(null);
    try {
      await deleteJob.mutateAsync(job.id);
    } catch (err) {
      setActionError(getApiErrorMessage(err));
    }
  }

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[20px] font-semibold tracking-tight text-zinc-950">
            Jobs
          </h1>
          {totalJobs != null && (
            <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-500">
              {totalJobs}
            </span>
          )}
        </div>
        <Button
          asChild
          className="h-9 rounded-md bg-[#2563EB] px-4 text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
        >
          <Link href="/admin/jobs/new">
            <Plus />
            Create job
          </Link>
        </Button>
      </div>

      <div
        className="flex gap-5 border-b border-zinc-200"
        role="tablist"
        aria-label="Filter jobs by status"
      >
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => {
              setTab(t.value);
              resetPage();
            }}
            className={cn(
              "-mb-px flex items-baseline gap-1.5 border-b-2 px-1 pb-2.5 text-[13px] transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20",
              tab === t.value
                ? "border-blue-600 font-medium text-blue-700"
                : "border-transparent text-zinc-500 hover:text-zinc-800",
            )}
          >
            {t.label}
            <span className="text-[11px] font-normal text-zinc-400">
              {counts[t.value] ?? "·"}
            </span>
          </button>
        ))}
      </div>

      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] text-red-700"
        >
          {actionError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full max-w-64">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-zinc-400"
          />
          <TextInput
            type="search"
            placeholder="Search jobs..."
            aria-label="Search jobs"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className="pl-8 text-[12px]"
          />
        </div>

        <div className="w-44">
          <Select
            aria-label="Filter by department"
            value={department}
            onChange={(event) => {
              setDepartment(event.target.value as Department | "");
              resetPage();
            }}
            className="h-9 text-[12px]"
          >
            <option value="">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {DEPARTMENT_LABELS[d]}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-44">
          <Select
            aria-label="Filter by location"
            value={location}
            onChange={(event) => {
              setLocation(event.target.value);
              resetPage();
            }}
            className="h-9 text-[12px]"
          >
            <option value="">All locations</option>
            {locationOptions.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-44">
          <Select
            aria-label="Filter by owner"
            value={ownerId}
            onChange={(event) => {
              setOwnerId(event.target.value);
              resetPage();
            }}
            className="h-9 text-[12px]"
          >
            <option value="">All owners</option>
            {members.map((member) => (
              <option key={member.membershipId} value={member.userId}>
                {member.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {error ? (
        <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-8 text-center">
          <p role="alert" className="text-[13px] text-red-600">
            {getApiErrorMessage(error)}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
            className="h-8 rounded-md border-zinc-300 text-[12px] font-medium shadow-none"
          >
            Try again
          </Button>
        </div>
      ) : isLoading ? (
        <div className="divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200 bg-white">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2 px-4 py-3.5">
              <Skeleton className="h-4 w-52" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-zinc-200 bg-white px-6 py-14 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
            <Briefcase className="size-5" />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold text-zinc-950">
              {hasFilters
                ? "No jobs match your filters"
                : tab === "PUBLISHED"
                  ? "No open jobs yet"
                  : tab === "DRAFT"
                    ? "No drafts yet"
                    : "No closed jobs yet"}
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-[12px] text-zinc-500">
              {hasFilters
                ? "Try a different search or filter."
                : "Create your first job and it will show up here as a draft you can finish anytime."}
            </p>
          </div>
          {hasFilters ? (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="h-8 rounded-md border-zinc-300 text-[12px] font-medium shadow-none"
            >
              Clear filters
            </Button>
          ) : (
            tab === "DRAFT" && (
              <Button
                asChild
                className="h-9 rounded-md bg-[#2563EB] px-4 text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
              >
                <Link href="/admin/jobs/new">
                  <Plus />
                  Create your first job
                </Link>
              </Button>
            )
          )}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
            <table className="w-full min-w-180 border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-100">
                  {[
                    "Job title",
                    "Status",
                    "Applicants",
                    "Shortlisted",
                    "Interviewing",
                    "Closing date",
                    "Owner",
                    "",
                  ].map((header, i) => (
                    <th
                      key={i}
                      scope="col"
                      className="px-4 py-3 text-[11px] font-medium text-zinc-500"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {items.map((job) => (
                  <JobRow
                    key={job.id}
                    job={job}
                    ownerName={
                      job.createdById
                        ? ownerNameByUserId.get(job.createdById)
                        : undefined
                    }
                    onPublish={handlePublish}
                    onClose={handleClose}
                    onDelete={handleDelete}
                    busy={busy}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-[12px] text-zinc-500">
                Page {data?.page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 rounded-md border-zinc-300 text-[12px] font-medium shadow-none"
                >
                  <ChevronLeft />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-8 rounded-md border-zinc-300 text-[12px] font-medium shadow-none"
                >
                  Next
                  <ChevronRight />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
