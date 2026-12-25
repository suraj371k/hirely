import { Suspense } from "react";

import PublicJobDetailPage from "@/features/jobs/components/public-job-detail-page";

// Dynamic segment + cacheComponents: allow this route to block instead of prerender.
export const instant = false;

export default function CandidateJobDetailPage() {
  return (
    <div className="min-h-[calc(100svh-3.5rem)] bg-zinc-50/60">
      <Suspense
        fallback={
          <div className="py-20 text-center text-[13px] text-zinc-500">
            Loading job...
          </div>
        }
      >
        <PublicJobDetailPage />
      </Suspense>
    </div>
  );
}
