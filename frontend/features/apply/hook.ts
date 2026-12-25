import { useMutation } from "@tanstack/react-query";
import { applyToJob, type ApplyPayload } from "./api";

export function useApplyToJob(slug: string) {
  return useMutation({
    mutationFn: (payload: ApplyPayload) => applyToJob(slug, payload),
  });
}
