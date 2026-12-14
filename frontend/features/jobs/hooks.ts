import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  closeJob,
  createJob,
  deleteJob,
  getJob,
  listJobs,
  publishJob,
  updateJob,
} from "./api";
import type {
  JobPayload,
  JobResponse,
  ListJobsParams,
} from "./types";

export const jobKey = (id: string) => ["jobs", id] as const;
export const jobsListKey = (params: ListJobsParams) =>
  ["jobs", "list", params] as const;

export function useJob(id?: string) {
  return useQuery({
    queryKey: jobKey(id ?? "none"),
    queryFn: () => getJob(id as string),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useJobs(params: ListJobsParams) {
  return useQuery({
    queryKey: jobsListKey(params),
    queryFn: () => listJobs(params),
    retry: false,
    placeholderData: (prev) => prev,
  });
}

// Creates the draft on the first save (no id yet), updates it afterwards.
// The response is written straight into the cache so the review screen always
// shows exactly what the server stored, including its readiness checks.
export function useSaveJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: JobPayload }) =>
      id ? updateJob(id, data) : createJob(data),
    onSuccess: (res: JobResponse) => {
      queryClient.setQueryData(jobKey(res.job.id), res);
      queryClient.invalidateQueries({ queryKey: ["jobs", "list"] });
    },
  });
}

export function usePublishJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => publishJob(id),
    onSuccess: (res: JobResponse) => {
      queryClient.setQueryData(jobKey(res.job.id), res);
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}

export function useCloseJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => closeJob(id),
    onSuccess: (res: JobResponse) => {
      queryClient.setQueryData(jobKey(res.job.id), res);
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteJob(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: jobKey(id) });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}
