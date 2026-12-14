-- CreateEnum
CREATE TYPE "Department" AS ENUM ('ENGINEERING', 'PRODUCT', 'DESIGN', 'DATA', 'MARKETING', 'SALES', 'HR', 'FINANCE', 'OPERATIONS', 'SUPPORT', 'OTHER');

-- CreateEnum
CREATE TYPE "EmploymentType" AS ENUM ('FULL_TIME', 'INTERNSHIP', 'PART_TIME', 'CONTRACT');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED');

-- CreateEnum
CREATE TYPE "SalaryPeriod" AS ENUM ('YEAR', 'MONTH');

-- CreateEnum
CREATE TYPE "RequirementType" AS ENUM ('MUST_HAVE', 'NICE_TO_HAVE');

-- CreateEnum
CREATE TYPE "RequirementImportance" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "ScreeningQuestionType" AS ENUM ('TEXT', 'YES_NO', 'MULTIPLE_CHOICE');

-- CreateEnum
CREATE TYPE "ApplicationField" AS ENUM ('RESUME', 'LINKEDIN', 'GITHUB', 'PORTFOLIO');

-- CreateTable
CREATE TABLE "Job" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "createdById" UUID,
    "status" "JobStatus" NOT NULL DEFAULT 'DRAFT',
    "slug" TEXT,
    "title" TEXT NOT NULL,
    "department" "Department",
    "location" TEXT,
    "workMode" "WorkMode",
    "employmentType" "EmploymentType",
    "openings" INTEGER NOT NULL DEFAULT 1,
    "salaryMin" INTEGER,
    "salaryMax" INTEGER,
    "salaryCurrency" TEXT NOT NULL DEFAULT 'INR',
    "salaryPeriod" "SalaryPeriod" NOT NULL DEFAULT 'YEAR',
    "closingDate" TIMESTAMP(3),
    "aboutRole" TEXT,
    "responsibilities" TEXT,
    "lookingFor" TEXT,
    "benefits" TEXT,
    "minExperienceYears" INTEGER,
    "interviewDurationMinutes" INTEGER,
    "liveCodingEnabled" BOOLEAN NOT NULL DEFAULT false,
    "reminderHoursBefore" INTEGER[] DEFAULT ARRAY[24, 1]::INTEGER[],
    "publishedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobRequirement" (
    "id" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "type" "RequirementType" NOT NULL DEFAULT 'MUST_HAVE',
    "importance" "RequirementImportance" NOT NULL DEFAULT 'MEDIUM',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "JobRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobScreeningQuestion" (
    "id" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "question" TEXT NOT NULL,
    "type" "ScreeningQuestionType" NOT NULL DEFAULT 'TEXT',
    "options" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "required" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "JobScreeningQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobCandidateField" (
    "id" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "field" "ApplicationField" NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "JobCandidateField_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobInterviewer" (
    "id" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "membershipId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JobInterviewer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobRubricCriterion" (
    "id" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "weight" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "JobRubricCriterion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Job_organizationId_status_idx" ON "Job"("organizationId", "status");

-- CreateIndex
CREATE INDEX "Job_createdById_idx" ON "Job"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "Job_organizationId_slug_key" ON "Job"("organizationId", "slug");

-- CreateIndex
CREATE INDEX "JobRequirement_jobId_idx" ON "JobRequirement"("jobId");

-- CreateIndex
CREATE INDEX "JobScreeningQuestion_jobId_idx" ON "JobScreeningQuestion"("jobId");

-- CreateIndex
CREATE UNIQUE INDEX "JobCandidateField_jobId_field_key" ON "JobCandidateField"("jobId", "field");

-- CreateIndex
CREATE INDEX "JobInterviewer_membershipId_idx" ON "JobInterviewer"("membershipId");

-- CreateIndex
CREATE UNIQUE INDEX "JobInterviewer_jobId_membershipId_key" ON "JobInterviewer"("jobId", "membershipId");

-- CreateIndex
CREATE INDEX "JobRubricCriterion_jobId_idx" ON "JobRubricCriterion"("jobId");

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobRequirement" ADD CONSTRAINT "JobRequirement_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobScreeningQuestion" ADD CONSTRAINT "JobScreeningQuestion_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobCandidateField" ADD CONSTRAINT "JobCandidateField_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobInterviewer" ADD CONSTRAINT "JobInterviewer_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobInterviewer" ADD CONSTRAINT "JobInterviewer_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "Membership"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobRubricCriterion" ADD CONSTRAINT "JobRubricCriterion_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;
