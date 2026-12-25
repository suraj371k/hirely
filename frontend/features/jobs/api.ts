import { isAxiosError } from "axios";

import { apiClient } from "@/lib/apiClient";
import type {
  JobListResponse,
  JobPayload,
  JobResponse,
  ListJobsParams,
} from "./types";

export const createJob = async (data: JobPayload): Promise<JobResponse> => {
  const res = await apiClient.post("/jobs", data);
  return res.data;
};

export const getJob = async (id: string): Promise<JobResponse> => {
  const res = await apiClient.get(`/jobs/${id}`);
  return res.data;
};

export const updateJob = async (
  id: string,
  data: JobPayload,
): Promise<JobResponse> => {
  const res = await apiClient.patch(`/jobs/${id}`, data);
  return res.data;
};

export const publishJob = async (id: string): Promise<JobResponse> => {
  const res = await apiClient.post(`/jobs/${id}/publish`);
  return res.data;
};

export const closeJob = async (id: string): Promise<JobResponse> => {
  const res = await apiClient.post(`/jobs/${id}/close`);
  return res.data;
};

export const deleteJob = async (id: string): Promise<{ success: boolean }> => {
  const res = await apiClient.delete(`/jobs/${id}`);
  return res.data;
};

export const listJobs = async (
  params: ListJobsParams,
): Promise<JobListResponse> => {
  const res = await apiClient.get("/jobs", { params });
  return res.data;
};

// Extracts "missing" labels from a publish-readiness 400 response, e.g.
// { message: { message: "Job is not ready to publish", readiness: { sections: { interviewPlan: { ready: false, missing: ["At least one interviewer"] } } } } }
export function getReadinessMissing(error: unknown): string[] {
  if (!isAxiosError(error)) return [];
  const payload = error.response?.data?.message;
  if (!payload || typeof payload !== "object") return [];
  const readiness = (
    payload as { readiness?: { sections?: Record<string, { missing?: unknown }> } }
  ).readiness;
  const sections = readiness?.sections;
  if (!sections) return [];

  const missing: string[] = [];
  for (const section of Object.values(sections)) {
    if (Array.isArray(section?.missing)) {
      for (const item of section.missing) {
        if (typeof item === "string" && item.trim()) missing.push(item);
      }
    }
  }
  return missing;
}

export function getApiErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message.trim()) return message;
    if (Array.isArray(message) && message.length > 0) {
      return message.map(String).join(". ");
    }
    if (message && typeof message === "object") {
      const nested = (message as { message?: unknown }).message;
      if (typeof nested === "string" && nested.trim()) return nested;
    }
    if (error.response?.status === 401) {
      return "Your session has expired. Please log in again.";
    }
    return "Something went wrong. Please try again.";
  }
  return "Something went wrong. Please try again.";
}
