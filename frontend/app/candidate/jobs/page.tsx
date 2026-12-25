import PublicJobsBoard from "@/features/jobs/components/public-jobs-board";

export default function CandidateJobsPage() {
  return (
    <div className="min-h-[calc(100svh-3.5rem)] bg-zinc-50/60">
      <main>
        <PublicJobsBoard />
      </main>
    </div>
  );
}
