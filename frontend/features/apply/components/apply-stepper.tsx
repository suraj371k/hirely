"use client";

import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { APPLY_STEPS } from "../constants";
import type { ApplyStepKey } from "../types";

export default function ApplyStepper({
  current,
  onStepClick,
}: {
  current: ApplyStepKey;
  onStepClick: (key: ApplyStepKey) => void;
}) {
  const currentIndex = APPLY_STEPS.findIndex((s) => s.key === current);

  return (
    <ol className="grid grid-cols-3 gap-2">
      {APPLY_STEPS.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isDone = index < currentIndex;

        return (
          <li key={step.key}>
            <button
              type="button"
              disabled={!isDone && !isCurrent}
              onClick={() => onStepClick(step.key)}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex h-11 w-full items-center gap-2 rounded-md border bg-white px-3 text-left text-[12px] font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20",
                isCurrent
                  ? "border-blue-600 text-zinc-950"
                  : isDone
                    ? "border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                    : "cursor-default border-zinc-200 text-zinc-500",
              )}
            >
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                  isCurrent
                    ? "bg-blue-600 text-white"
                    : isDone
                      ? "text-green-600"
                      : "border border-zinc-300 bg-white text-zinc-500",
                )}
              >
                {isDone ? (
                  <Check className="size-3.5" strokeWidth={3} />
                ) : (
                  index + 1
                )}
              </span>
              {step.label}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
