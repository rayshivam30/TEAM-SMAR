/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `panchayats` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."panchayats" ADD COLUMN     "email" TEXT,
ADD COLUMN     "password" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "panchayats_email_key" ON "public"."panchayats"("email");
