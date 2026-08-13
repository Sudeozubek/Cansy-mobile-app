-- Replace displayName with firstName + lastName
ALTER TABLE "User" ADD COLUMN "firstName" TEXT;
ALTER TABLE "User" ADD COLUMN "lastName" TEXT;

UPDATE "User" SET "firstName" = "displayName" WHERE "displayName" IS NOT NULL;

ALTER TABLE "User" DROP COLUMN "displayName";
