-- Add locale to monthly savings insights (one cached analysis per user / month / language).
ALTER TABLE "SavingsInsight" ADD COLUMN "locale" TEXT NOT NULL DEFAULT 'tr';

DROP INDEX IF EXISTS "SavingsInsight_userId_periodMonth_key";

CREATE UNIQUE INDEX "SavingsInsight_userId_periodMonth_locale_key"
  ON "SavingsInsight"("userId", "periodMonth", "locale");
