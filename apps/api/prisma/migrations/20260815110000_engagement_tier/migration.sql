-- CreateEnum
CREATE TYPE "EngagementTier" AS ENUM ('new', 'inactive', 'dormant', 'low', 'medium', 'high');

-- AlterTable
ALTER TABLE "User" ADD COLUMN "engagementTier" "EngagementTier" NOT NULL DEFAULT 'new';
ALTER TABLE "User" ADD COLUMN "engagementTierAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "User_engagementTier_idx" ON "User"("engagementTier");
