-- CreateTable
CREATE TABLE "SavingsInsight" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "periodMonth" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "highlights" JSONB NOT NULL,
    "source" TEXT NOT NULL,
    "provider" TEXT,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SavingsInsight_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SavingsInsight_userId_idx" ON "SavingsInsight"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SavingsInsight_userId_periodMonth_key" ON "SavingsInsight"("userId", "periodMonth");

-- AddForeignKey
ALTER TABLE "SavingsInsight" ADD CONSTRAINT "SavingsInsight_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
