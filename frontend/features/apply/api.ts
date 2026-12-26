import { apiClient } from "@/lib/apiClient";

export type ApplyPayload = {
  resumeId?: string;
  phone: string;
  location: string;
  experience: string;
  noticePeriod: string;
  answers: { questionId: string; answer: string }[];
};

export type ApplyResponse = {
  message: string;
  application: { id: string; createdAt: string };
};

// POST /jobs/:slug/apply (needs a logged-in candidate)
export const applyToJob = async (
  slug: string,
  payload: ApplyPayload,
): Promise<ApplyResponse> => {
  const res = await apiClient.post(
    `/jobs/${encodeURIComponent(slug)}/apply`,
    payload,
  );
  return res.data;
};
