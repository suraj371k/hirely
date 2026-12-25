-- AlterTable
ALTER TABLE "Apply" ALTER COLUMN "resumeId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "ApplyAnswer" (
    "id" UUID NOT NULL,
    "applyId" UUID NOT NULL,
    "questionId" UUID,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApplyAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ApplyAnswer_questionId_idx" ON "ApplyAnswer"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "ApplyAnswer_applyId_questionId_key" ON "ApplyAnswer"("applyId", "questionId");

-- AddForeignKey
ALTER TABLE "ApplyAnswer" ADD CONSTRAINT "ApplyAnswer_applyId_fkey" FOREIGN KEY ("applyId") REFERENCES "Apply"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplyAnswer" ADD CONSTRAINT "ApplyAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "JobScreeningQuestion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
