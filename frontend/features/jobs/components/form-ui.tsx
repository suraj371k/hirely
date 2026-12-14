"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// Same look as the inputs on the auth / organization screens
export const inputClass =
  "h-9 rounded-md border-zinc-300 bg-white text-[13px] text-zinc-900 shadow-none placeholder:text-zinc-400 focus-visible:border-blue-600 focus-visible:ring-blue-600/15";

const controlClass =
  "w-full rounded-md border border-zinc-300 bg-white text-[13px] text-zinc-900 shadow-none outline-none transition-[color,box-shadow] placeholder:text-zinc-400 focus-visible:border-blue-600 focus-visible:ring-[3px] focus-visible:ring-blue-600/15 aria-invalid:border-red-500 aria-invalid:ring-red-500/15 disabled:cursor-not-allowed disabled:opacity-50";

export function TextInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return <Input className={cn(inputClass, className)} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(controlClass, "h-9 appearance-none pr-8 pl-3", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-zinc-400"
      />
    </div>
  );
}

export function TextArea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(controlClass, "min-h-28 resize-y px-3 py-2 leading-relaxed", className)}
      {...props}
    />
  );
}

export function Field({
  label,
  htmlFor,
  optional,
  hint,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-[12px] font-medium text-zinc-900">
        {label}
        {optional && (
          <span className="font-normal text-zinc-400">(optional)</span>
        )}
      </Label>
      {children}
      {hint && !error && <p className="text-[11px] text-zinc-500">{hint}</p>}
      {error && (
        <p role="alert" className="text-[11px] text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-[11px] text-red-500">
      {message}
    </p>
  );
}

// One-of-N buttons (e.g. Onsite / Hybrid / Remote)
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  invalid,
}: {
  label: string;
  value: T | "";
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  invalid?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-invalid={invalid || undefined}
      className={cn(
        "inline-flex rounded-md border bg-zinc-50 p-0.5",
        invalid ? "border-red-500" : "border-zinc-200",
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-[5px] px-3.5 py-1.5 text-[12px] font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20",
              selected
                ? "bg-white text-blue-700 shadow-sm ring-1 ring-zinc-200"
                : "text-zinc-500 hover:text-zinc-800",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

// On / off switch
export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-5 w-9 shrink-0 rounded-full transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/25",
        checked ? "bg-blue-600" : "bg-zinc-300",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform",
          checked && "translate-x-4",
        )}
      />
    </button>
  );
}

// Pill that toggles on/off (reminders, etc.)
export function ToggleChip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20",
        selected
          ? "border-blue-600 bg-blue-50 text-blue-700"
          : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300",
      )}
    >
      {selected && <Check className="size-3" strokeWidth={3} />}
      {children}
    </button>
  );
}

export function toggleInList(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
