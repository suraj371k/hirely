import { Suspense } from "react";

import CandidateNavbar, {
  CandidateNavbarFallback,
} from "@/features/candidate/components/candidate-navbar";

// Shared by every /candidate/* page (jobs list, job detail, apply flow)
export default function CandidateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={<CandidateNavbarFallback />}>
        <CandidateNavbar />
      </Suspense>
      {children}
    </>
  );
}
