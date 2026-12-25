import { useQuery } from "@tanstack/react-query";
import {
  getPublicJob,
  getPublicJobFacets,
  listPublicJobs,
} from "./public-api";
import type { PublicJobsParams } from "./public-types";

export const publicJobsKey = (params: PublicJobsParams) =>
  ["public-jobs", "list", params] as const;

export function usePublicJobs(params: PublicJobsParams) {
  return useQuery({
    queryKey: publicJobsKey(params),
    queryFn: () => listPublicJobs(params),
    retry: false,
    placeholderData: (prev) => prev,
  });
}

export function usePublicJob(slug?: string) {
  return useQuery({
    queryKey: ["public-jobs", "detail", slug ?? "none"],
    queryFn: () => getPublicJob(slug as string),
    enabled: Boolean(slug),
    retry: false,
  });
}

export function usePublicJobFacets() {
  return useQuery({
    queryKey: ["public-jobs", "facets"],
    queryFn: getPublicJobFacets,
    retry: false,
    staleTime: 5 * 60_000,
  });
}
