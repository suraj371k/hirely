import { Suspense } from "react";

import ApplyFlow from "@/features/apply/components/apply-flow";

// Uses useSearchParams (?job=slug): allow this route to block instead of prerender.
export const instant = false;

export default function ApplyPage() {
  return (
    <div className="min-h-[calc(100svh-3.5rem)] bg-white">
      <Suspense
        fallback={
          <div className="py-20 text-center text-[13px] text-zinc-500">
            Loading application...
          </div>
        }
      >
        <ApplyFlow />
      </Suspense>
    </div>
  );
}
