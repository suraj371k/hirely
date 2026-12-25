-- CreateEnum
CREATE TYPE "Experience" AS ENUM ('ZERO_TO_ONE_YEAR', 'ONE_TO_THREE_YEAR', 'THREE_TO_FIVE_YEAR', 'FIVE_TO_SEVEN_YEAR', 'SEVEN_PLUS');

-- CreateEnum
CREATE TYPE "NoticePeriod" AS ENUM ('IMMEDIATE', 'FIFTEEN_DAYS', 'THIRTY_DAYS', 'SIXTY_DAYS', 'NINETY_DAYS');

-- AlterTable
ALTER TABLE "Job" ALTER COLUMN "salaryCurrency" SET DEFAULT '$';

-- CreateTable
CREATE TABLE "Apply" (
    "id" UUID NOT NULL,
    "resumeId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "candidateLinkId" UUID,
    "savedResume" TEXT,
    "phone" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "experience" "Experience" NOT NULL,
    "noticePeriod" "NoticePeriod" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Apply_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Apply_jobId_idx" ON "Apply"("jobId");

-- CreateIndex
CREATE INDEX "Apply_resumeId_idx" ON "Apply"("resumeId");

-- CreateIndex
CREATE UNIQUE INDEX "Apply_userId_jobId_key" ON "Apply"("userId", "jobId");

-- AddForeignKey
ALTER TABLE "Apply" ADD CONSTRAINT "Apply_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Apply" ADD CONSTRAINT "Apply_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Apply" ADD CONSTRAINT "Apply_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Apply" ADD CONSTRAINT "Apply_candidateLinkId_fkey" FOREIGN KEY ("candidateLinkId") REFERENCES "CandidateLink"("id") ON DELETE SET NULL ON UPDATE CASCADE;
