"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DEPARTMENTS,
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
  type Department,
  type EmploymentType,
  type WorkMode,
} from "../constants";
import { getApiErrorMessage } from "../api";
import { usePublicJobFacets, usePublicJobs } from "../public-hooks";
import PublicJobCard from "./public-job-card";
import { Select, TextInput } from "./form-ui";

const PAGE_LIMIT = 20;

export default function PublicJobsBoard() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<Department | "">("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState<WorkMode | "">("");
  const [employmentType, setEmploymentType] = useState<EmploymentType | "">("");
  const [organizationId, setOrganizationId] = useState("");
  const [page, setPage] = useState(1);

  // Debounce the search box into the query param
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, error, refetch } = usePublicJobs({
    ...(search ? { search } : {}),
    ...(department ? { department } : {}),
    ...(location ? { location } : {}),
    ...(workMode ? { workMode } : {}),
    ...(employmentType ? { employmentType } : {}),
    ...(organizationId ? { organizationId } : {}),
    page,
    limit: PAGE_LIMIT,
  });

  const { data: facets } = usePublicJobFacets();

  const hasFilters = Boolean(
    search || department || location || workMode || employmentType || organizationId,
  );

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setDepartment("");
    setLocation("");
    setWorkMode("");
    setEmploymentType("");
    setOrganizationId("");
    setPage(1);
  }

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-zinc-950">
          Open roles
        </h1>
        <p className="mt-1 text-[13px] text-zinc-500">
          {data
            ? `${data.total} role${data.total === 1 ? "" : "s"} hiring now`
            : "Find your next role"}
        </p>
      </div>

      <div className="mt-6 space-y-3">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400"
          />
          <TextInput
            type="search"
            placeholder="Search by title, company or location..."
            aria-label="Search jobs"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className="h-10 pl-9 text-[13px]"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="w-44">
            <Select
              aria-label="Filter by department"
              value={department}
              onChange={(event) => {
                setDepartment(event.target.value as Department | "");
                setPage(1);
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
                setPage(1);
              }}
              className="h-9 text-[12px]"
            >
              <option value="">All locations</option>
              {(facets?.locations ?? []).map((f) => (
                <option key={f.value} value={f.value}>
                  {f.value} ({f.count})
                </option>
              ))}
            </Select>
          </div>

          <div className="w-44">
            <Select
              aria-label="Filter by work mode"
              value={workMode}
              onChange={(event) => {
                setWorkMode(event.target.value as WorkMode | "");
                setPage(1);
              }}
              className="h-9 text-[12px]"
            >
              <option value="">All work modes</option>
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {WORK_MODE_LABELS[m]}
                </option>
              ))}
            </Select>
          </div>

          <div className="w-44">
            <Select
              aria-label="Filter by employment type"
              value={employmentType}
              onChange={(event) => {
                setEmploymentType(event.target.value as EmploymentType | "");
                setPage(1);
              }}
              className="h-9 text-[12px]"
            >
              <option value="">All types</option>
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {EMPLOYMENT_TYPE_LABELS[t]}
                </option>
              ))}
            </Select>
          </div>

          <div className="w-44">
            <Select
              aria-label="Filter by company"
              value={organizationId}
              onChange={(event) => {
                setOrganizationId(event.target.value);
                setPage(1);
              }}
              className="h-9 text-[12px]"
            >
              <option value="">All companies</option>
              {(facets?.organizations ?? []).map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.count})
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="mt-6">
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
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex gap-4 rounded-xl border border-zinc-200 bg-white p-5"
              >
                <Skeleton className="size-10 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-3 w-40" />
                  <Skeleton className="h-5 w-64" />
                </div>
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
                {hasFilters ? "No roles match your filters" : "No open roles yet"}
              </h2>
              <p className="mx-auto mt-1 max-w-sm text-[12px] text-zinc-500">
                {hasFilters
                  ? "Try a different search or clear the filters."
                  : "Check back soon — new roles are posted regularly."}
              </p>
            </div>
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="h-8 rounded-md border-zinc-300 text-[12px] font-medium shadow-none"
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <>
            <ul className="space-y-3">
              {items.map((job) => (
                <li key={job.id}>
                  <PublicJobCard job={job} />
                </li>
              ))}
            </ul>

            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between">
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
                    onClick={() =>
                      setPage((p) => Math.min(totalPages, p + 1))
                    }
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

      <p className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-[11px] text-zinc-400">
        <span className="inline-flex items-center gap-1">
          <Building2 className="size-3" />
          Powered by Hirely
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3" />
          Roles across {facets?.organizations.length ?? 0} companies
        </span>
      </p>
    </div>
  );
}
