-- CreateEnum
CREATE TYPE "JobOfferStatus" AS ENUM ('DRAFT', 'ACTIVE', 'CLOSED');

-- CreateTable
CREATE TABLE "JobOffer" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "company" TEXT,
    "location" TEXT,
    "contractType" TEXT,
    "remotePolicy" TEXT,
    "description" TEXT NOT NULL,
    "requiredSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "preferredSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "experienceLevel" TEXT,
    "requiredExperienceYears" INTEGER,
    "educationLevel" TEXT,
    "status" "JobOfferStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobOfferLanguage" (
    "id" TEXT NOT NULL,
    "jobOfferId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "level" TEXT,
    "required" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "JobOfferLanguage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "JobOfferLanguage_jobOfferId_idx" ON "JobOfferLanguage"("jobOfferId");

-- AddForeignKey
ALTER TABLE "JobOfferLanguage" ADD CONSTRAINT "JobOfferLanguage_jobOfferId_fkey" FOREIGN KEY ("jobOfferId") REFERENCES "JobOffer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
