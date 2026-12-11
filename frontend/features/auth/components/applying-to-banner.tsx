import { Building2 } from "lucide-react";

export default function ApplyingToBanner({
  jobTitle = "Senior Frontend Engineer",
  company = "Northwind Labs",
}: {
  jobTitle?: string;
  company?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-600">
        <Building2 className="size-3.5" strokeWidth={1.8} />
      </span>
      <p className="text-[12px] leading-tight text-zinc-500">
        <span className="font-medium text-zinc-900">Applying to {jobTitle}</span>
        {" · "}
        {company}
      </p>
    </div>
  );
}
