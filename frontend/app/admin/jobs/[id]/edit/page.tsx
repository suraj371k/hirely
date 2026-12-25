import { Suspense } from "react";

import EditJob from "@/features/jobs/components/edit-job";

// Dynamic segment + cacheComponents: allow this route to block instead of prerender.
export const instant = false;

export default function EditJobPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-[13px] text-zinc-500">
          Loading job...
        </div>
      }
    >
      <EditJob />
    </Suspense>
  );
}
