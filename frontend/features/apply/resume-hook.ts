import { useQuery } from "@tanstack/react-query";
import { listMyResumes } from "./resume-api";

export function useMyResumes(enabled = true) {
  return useQuery({
    queryKey: ["resumes", "mine"],
    queryFn: listMyResumes,
    enabled,
    retry: false,
  });
}
