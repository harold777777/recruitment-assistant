/*
  Warnings:

  - A unique constraint covering the columns `[fileHash]` on the table `ApplicationFile` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "ApplicationFile" ADD COLUMN     "fileHash" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationFile_fileHash_key" ON "ApplicationFile"("fileHash");
