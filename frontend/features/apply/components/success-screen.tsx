import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import AuthFooter from "@/features/auth/components/auth-footer";
import type { JobSummary } from "../types";

const NEXT_STEPS = [
  "Your resume is reviewed",
  "If shortlisted, you'll get an email to choose an interview time",
  "Live interview with the team",
];

export default function SuccessScreen({ job }: { job: JobSummary }) {
  return (
    <div className="flex min-h-[calc(100svh-3.5rem)] flex-col bg-white">
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <section className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6">
          <div className="flex size-8 items-center justify-center rounded-md bg-green-50 text-green-600">
            <Check className="size-4" strokeWidth={3} />
          </div>

          <h1 className="mt-4 text-[18px] font-semibold tracking-tight text-zinc-950">
            Application submitted
          </h1>
          <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-500">
            {job.organizationName} received your application for{" "}
            <span className="font-medium text-zinc-700">{job.title}</span>.
            We&apos;ll email you when there&apos;s an update.
          </p>

          <div className="mt-5 border-t border-zinc-100 pt-4">
            <h2 className="text-[12px] font-semibold text-zinc-900">
              What happens next
            </h2>
            <ol className="mt-3 space-y-3">
              {NEXT_STEPS.map((text, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <span className="mt-px flex size-4 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-[10px] font-medium text-zinc-500">
                    {index + 1}
                  </span>
                  <span className="text-[12px] leading-relaxed text-zinc-600">
                    {text}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <Button
              asChild
              className="h-9 rounded-md bg-[#2563EB] text-[12px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
            >
              <Link href="/candidate/jobs">View application</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-9 rounded-md border-zinc-300 text-[12px] font-medium text-zinc-700 shadow-none"
            >
              <Link href="/">Go to home</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="px-4 pb-6 sm:px-6">
        <AuthFooter showPrompt={false} />
      </footer>
    </div>
  );
}
