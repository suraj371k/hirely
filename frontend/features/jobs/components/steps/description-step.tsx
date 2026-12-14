"use client";

import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { cn } from "@/lib/utils";
import type { JobFormValues, StepErrors } from "../../schema";
import { FieldError, TextArea } from "../form-ui";

const TABS = [
  {
    field: "aboutRole",
    label: "About the role",
    placeholder:
      "Give a short overview of the role, the team and the problems they work on.",
  },
  {
    field: "responsibilities",
    label: "What you'll do",
    placeholder: "List the day-to-day responsibilities, one per line.",
  },
  {
    field: "lookingFor",
    label: "What we're looking for",
    placeholder: "Describe the skills, experience and traits that fit this role.",
  },
  {
    field: "benefits",
    label: "Benefits",
    placeholder: "Perks, learning budget, health cover, flexible hours…",
  },
] as const;

type TabField = (typeof TABS)[number]["field"];

export default function DescriptionStep({ errors }: { errors: StepErrors }) {
  const { register, control } = useFormContext<JobFormValues>();
  const [selected, setSelected] = useState<TabField>("aboutRole");
  const filled = useWatch({ control, name: TABS.map((t) => t.field) });

  // After a failed "Continue", jump to the first tab that has an error
  const active = errors[selected]
    ? selected
    : (TABS.find((t) => errors[t.field])?.field ?? selected);
  const activeTab = TABS.find((t) => t.field === active) ?? TABS[0];

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Description sections"
        className="flex flex-wrap gap-1 border-b border-zinc-200"
      >
        {TABS.map((tab, i) => {
          const isActive = tab.field === active;
          const hasContent = Boolean(filled[i]?.trim());
          return (
            <button
              key={tab.field}
              type="button"
              role="tab"
              id={`tab-${tab.field}`}
              aria-selected={isActive}
              aria-controls="description-panel"
              onClick={() => setSelected(tab.field)}
              className={cn(
                "-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-[12px] font-medium transition-colors outline-none focus-visible:text-blue-700",
                isActive
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-zinc-500 hover:text-zinc-800",
              )}
            >
              {tab.label}
              {errors[tab.field] ? (
                <span className="size-1.5 rounded-full bg-red-500" aria-label="has an error" />
              ) : hasContent ? (
                <span className="size-1.5 rounded-full bg-emerald-500" aria-label="filled in" />
              ) : null}
            </button>
          );
        })}
      </div>

      <div
        id="description-panel"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab.field}`}
        className="space-y-1.5"
      >
        {/* key remounts the textarea so it picks up the active field's value */}
        <TextArea
          key={activeTab.field}
          rows={12}
          placeholder={activeTab.placeholder}
          aria-label={activeTab.label}
          aria-invalid={Boolean(errors[activeTab.field])}
          {...register(activeTab.field)}
        />
        <FieldError message={errors[activeTab.field]} />
      </div>
    </div>
  );
}
