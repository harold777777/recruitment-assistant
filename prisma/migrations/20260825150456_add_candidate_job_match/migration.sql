-- CreateTable
CREATE TABLE "CandidateJobMatch" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "jobOfferId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "matchedRequiredSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "missingRequiredSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "matchedPreferredSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "experienceMatch" BOOLEAN,
    "educationMatch" BOOLEAN,
    "languagesMatch" BOOLEAN,
    "explanation" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CandidateJobMatch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CandidateJobMatch_candidateId_idx" ON "CandidateJobMatch"("candidateId");

-- CreateIndex
CREATE INDEX "CandidateJobMatch_jobOfferId_idx" ON "CandidateJobMatch"("jobOfferId");

-- CreateIndex
CREATE UNIQUE INDEX "CandidateJobMatch_candidateId_jobOfferId_key" ON "CandidateJobMatch"("candidateId", "jobOfferId");

-- AddForeignKey
ALTER TABLE "CandidateJobMatch" ADD CONSTRAINT "CandidateJobMatch_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateJobMatch" ADD CONSTRAINT "CandidateJobMatch_jobOfferId_fkey" FOREIGN KEY ("jobOfferId") REFERENCES "JobOffer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
