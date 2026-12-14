import type {
  ApplicationField,
  Department,
  EmploymentType,
  JobStatus,
  QuestionType,
  RequirementImportance,
  RequirementType,
  SalaryPeriod,
  WorkMode,
} from "./constants";

// Shapes returned by the backend (see backend/src/modules/jobs/jobs.service.ts)

export type ReadinessSectionKey =
  | "basics"
  | "description"
  | "requirements"
  | "application"
  | "interviewPlan";

export type JobReadiness = {
  ready: boolean;
  readySections: number;
  totalSections: number;
  sections: Record<ReadinessSectionKey, { ready: boolean; missing: string[] }>;
};

export type JobDetail = {
  id: string;
  organizationId: string;
  status: JobStatus;
  slug: string | null;

  title: string;
  department: Department | null;
  location: string | null;
  workMode: WorkMode | null;
  employmentType: EmploymentType | null;
  openings: number;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  salaryPeriod: SalaryPeriod;
  closingDate: string | null;

  aboutRole: string | null;
  responsibilities: string | null;
  lookingFor: string | null;
  benefits: string | null;

  minExperienceYears: number | null;

  interviewDurationMinutes: number | null;
  liveCodingEnabled: boolean;
  reminderHoursBefore: number[];

  publishedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;

  requirements: {
    id: string;
    name: string;
    type: RequirementType;
    importance: RequirementImportance;
    sortOrder: number;
  }[];
  screeningQuestions: {
    id: string;
    question: string;
    type: QuestionType;
    options: string[];
    required: boolean;
    sortOrder: number;
  }[];
  candidateFields: { id: string; field: ApplicationField; required: boolean }[];
  rubric: {
    id: string;
    name: string;
    description: string | null;
    weight: number;
    sortOrder: number;
  }[];
  interviewers: {
    membershipId: string;
    role: "OWNER" | "ADMIN" | "INTERVIEWER";
    userId: string;
    name: string;
    email: string;
    avatarUrl: string | null;
  }[];

  readiness: JobReadiness;
};

export type JobResponse = { job: JobDetail };

// GET /jobs list item: scalar job columns + relation counts (no readiness)
export type JobListItem = {
  id: string;
  organizationId: string;
  status: JobStatus;
  slug: string | null;
  title: string;
  department: Department | null;
  location: string | null;
  workMode: WorkMode | null;
  employmentType: EmploymentType | null;
  openings: number;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  salaryPeriod: SalaryPeriod;
  closingDate: string | null;
  publishedAt: string | null;
  closedAt: string | null;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
  _count: { requirements: number; interviewers: number };
};

export type JobListResponse = {
  items: JobListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ListJobsParams = {
  status?: JobStatus;
  department?: Department;
  location?: string;
  ownerId?: string;
  search?: string;
  page?: number;
  limit?: number;
};

// Body for POST /jobs and PATCH /jobs/:id
export type JobPayload = Record<string, unknown>;
