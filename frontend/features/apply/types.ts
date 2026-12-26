export type ApplyStepKey = "resume" | "details" | "review";

export type ApplyStep = {
  key: ApplyStepKey;
  label: string;
};

export type ResumeFile = {
  id: string;
  name: string;
  size: number;
};

export type UploadingFile = {
  name: string;
  size: number;
  progress: number;
};

export type JobSummary = {
  title: string;
  organizationName: string;
  meta: string;
};
