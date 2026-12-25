import {
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
  type SalaryPeriod,
} from "./constants";
import type { JobDetail } from "./types";

function trimZeros(n: number) {
  return Number(n.toFixed(2)).toString();
}

// "₹32L" for rupees (lakh / crore), "$120K" / "$1.2M" for everything else
export function formatMoney(amount: number, currency: string) {
  if (currency === "₹") {
    if (amount >= 10_000_000) return `${currency}${trimZeros(amount / 10_000_000)}Cr`;
    if (amount >= 100_000) return `${currency}${trimZeros(amount / 100_000)}L`;
    if (amount >= 1_000) return `${currency}${trimZeros(amount / 1_000)}K`;
    return `${currency}${amount}`;
  }
  if (amount >= 1_000_000) return `${currency}${trimZeros(amount / 1_000_000)}M`;
  if (amount >= 1_000) return `${currency}${trimZeros(amount / 1_000)}K`;
  return `${currency}${amount}`;
}

export function formatSalaryRange(input: {
  min: number | null;
  max: number | null;
  currency: string;
  period: SalaryPeriod;
}) {
  const { min, max, currency, period } = input;
  if (min == null && max == null) return null;

  const per = period === "YEAR" ? "year" : "month";
  if (min != null && max != null) {
    return `${formatMoney(min, currency)} – ${formatMoney(max, currency)} / ${per}`;
  }
  if (min != null) return `From ${formatMoney(min, currency)} / ${per}`;
  return `Up to ${formatMoney(max as number, currency)} / ${per}`;
}

// "Posted 3 days ago" / "Posted today" relative to publishedAt
export function formatPostedAgo(iso: string | null, now = Date.now()) {
  if (!iso) return null;
  const diffMs = now - new Date(iso).getTime();
  if (diffMs < 0) return "Posted today";

  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 60) return "Posted today";

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Posted ${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Posted 1 day ago";
  if (days < 30) return `Posted ${days} days ago`;

  const months = Math.floor(days / 30);
  if (months === 1) return "Posted 1 month ago";
  if (months < 12) return `Posted ${months} months ago`;

  const years = Math.floor(months / 12);
  return years === 1 ? "Posted 1 year ago" : `Posted ${years} years ago`;
}

// Closing dates are stored as UTC midnight, so format in UTC to avoid off-by-one
export function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatReminders(hours: number[]) {
  if (hours.length === 0) return "None";
  const parts = [...hours].sort((a, b) => b - a).map((h) => `${h}h`);
  const joined =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `${joined} before interview`;
}

export function formatJobSubtitle(job: JobDetail, organizationName: string) {
  return job.title.trim() ? `${job.title} · ${organizationName}` : organizationName;
}

export const labelFor = {
  department: (v: JobDetail["department"]) => (v ? DEPARTMENT_LABELS[v] : null),
  workMode: (v: JobDetail["workMode"]) => (v ? WORK_MODE_LABELS[v] : null),
  employmentType: (v: JobDetail["employmentType"]) =>
    v ? EMPLOYMENT_TYPE_LABELS[v] : null,
};
