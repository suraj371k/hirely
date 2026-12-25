import { apiClient } from "@/lib/apiClient";
import type {
  PublicJobResponse,
  PublicJobsFacets,
  PublicJobsParams,
  PublicJobsResponse,
} from "./public-types";

export const listPublicJobs = async (
  params: PublicJobsParams,
): Promise<PublicJobsResponse> => {
  const res = await apiClient.get("/public/jobs", { params });
  return res.data;
};

export const getPublicJob = async (
  slug: string,
): Promise<PublicJobResponse> => {
  const res = await apiClient.get(`/public/jobs/${slug}`);
  return res.data;
};

export const getPublicJobFacets = async (): Promise<PublicJobsFacets> => {
  const res = await apiClient.get("/public/jobs/facets");
  return res.data;
};
