-- CreateEnum
CREATE TYPE "CatalogSuggestionStatus" AS ENUM ('pending', 'approved', 'rejected');

-- CreateTable
CREATE TABLE "ProviderCatalogSuggestion" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "providerName" TEXT NOT NULL,
    "planName" TEXT,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "billingCycle" "BillingCycle" NOT NULL DEFAULT 'monthly',
    "websiteUrl" TEXT,
    "notes" TEXT,
    "status" "CatalogSuggestionStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProviderCatalogSuggestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProviderCatalogSuggestion_subscriptionId_key" ON "ProviderCatalogSuggestion"("subscriptionId");

-- CreateIndex
CREATE INDEX "ProviderCatalogSuggestion_userId_idx" ON "ProviderCatalogSuggestion"("userId");

-- CreateIndex
CREATE INDEX "ProviderCatalogSuggestion_status_idx" ON "ProviderCatalogSuggestion"("status");

-- AddForeignKey
ALTER TABLE "ProviderCatalogSuggestion" ADD CONSTRAINT "ProviderCatalogSuggestion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProviderCatalogSuggestion" ADD CONSTRAINT "ProviderCatalogSuggestion_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;
