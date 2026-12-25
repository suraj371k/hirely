export type ApplicationStatus =
  | "Shortlisted"
  | "Interview scheduled"
  | "Under review"
  | "Not selected"
  | "Withdrawn";

export interface Application {
  id: number;
  role: string;
  company: string;
  icon: string; // lucide-react icon name (closest match to the design)
  appliedDate: string;
  status: ApplicationStatus;
  lastUpdate: string;
}

export const applications: Application[] = [
  {
    id: 1,
    role: "Senior Frontend Engineer",
    company: "Northwind Labs",
    icon: "Navigation",
    appliedDate: "28 Nov 2026",
    status: "Shortlisted",
    lastUpdate: "Today, 9:15 AM",
  },
  {
    id: 2,
    role: "Frontend Platform Engineer",
    company: "Kestrel Cloud",
    icon: "Layers",
    appliedDate: "24 Nov 2026",
    status: "Interview scheduled",
    lastUpdate: "2 Dec 2026",
  },
  {
    id: 3,
    role: "UI Systems Engineer",
    company: "VervePay",
    icon: "SquareSquare",
    appliedDate: "19 Nov 2026",
    status: "Shortlisted",
    lastUpdate: "30 Nov 2026",
  },
  {
    id: 4,
    role: "Product Engineer, Web",
    company: "Linearity AI",
    icon: "CircleCheck",
    appliedDate: "15 Nov 2026",
    status: "Under review",
    lastUpdate: "22 Nov 2026",
  },
  {
    id: 5,
    role: "Staff Frontend Engineer",
    company: "FinStack India",
    icon: "Signpost",
    appliedDate: "11 Nov 2026",
    status: "Under review",
    lastUpdate: "14 Nov 2026",
  },
  {
    id: 6,
    role: "Frontend Architect",
    company: "Pulse Analytics",
    icon: "Activity",
    appliedDate: "02 Nov 2026",
    status: "Not selected",
    lastUpdate: "18 Nov 2026",
  },
  {
    id: 7,
    role: "Design Engineer",
    company: "Arcadia DevTools",
    icon: "CodeXml",
    appliedDate: "25 Oct 2026",
    status: "Withdrawn",
    lastUpdate: "04 Nov 2026",
  },
  {
    id: 8,
    role: "Senior React Developer",
    company: "Meridian Health",
    icon: "Shield",
    appliedDate: "12 Oct 2026",
    status: "Not selected",
    lastUpdate: "29 Oct 2026",
  },
];
