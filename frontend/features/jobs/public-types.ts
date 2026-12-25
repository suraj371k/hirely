import type {
  ApplicationField,
  Department,
  EmploymentType,
  QuestionType,
  RequirementImportance,
  RequirementType,
  SalaryPeriod,
  WorkMode,
} from "./constants";

// Shapes returned by the public (unauthenticated) jobs API.
// Deliberately separate from JobDetail: no rubric, interviewers,
// readiness, createdById, or other employer-only data.

export type PublicOrganization = {
  name: string;
  slug: string;
  logoUrl: string | null;
};

export type PublicJobSummary = {
  id: string;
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
  minExperienceYears: number | null;
  publishedAt: string | null;
  organization: PublicOrganization;
  requirements: { name: string }[];
};

export type PublicScreeningQuestion = {
  id: string;
  question: string;
  type: QuestionType;
  options: string[];
  required: boolean;
};

export type PublicJobDetail = Omit<
  PublicJobSummary,
  "requirements"
> & {
  aboutRole: string | null;
  responsibilities: string | null;
  lookingFor: string | null;
  benefits: string | null;
  requirements: {
    name: string;
    type: RequirementType;
    importance: RequirementImportance;
  }[];
  screeningQuestions: PublicScreeningQuestion[];
  candidateFields: { field: ApplicationField; required: boolean }[];
};

export type PublicJobResponse = { job: PublicJobDetail };

export type PublicJobsResponse = {
  items: PublicJobSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type PublicJobsParams = {
  search?: string;
  department?: Department;
  location?: string;
  workMode?: WorkMode;
  employmentType?: EmploymentType;
  organizationId?: string;
  page?: number;
  limit?: number;
};

type Facet<T> = { value: T; count: number };

export type PublicJobsFacets = {
  departments: Facet<Department>[];
  locations: Facet<string>[];
  workModes: Facet<WorkMode>[];
  employmentTypes: Facet<EmploymentType>[];
  organizations: (PublicOrganization & { id: string; count: number })[];
};
