-- Ensure profile columns exist before altering NOT NULL (shadow DB friendly)
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "address" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "nationalId" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "profileImageUrl" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "profileCompleted" BOOLEAN DEFAULT false;

-- Now enforce NOT NULL if present in schema
ALTER TABLE "User" ALTER COLUMN "profileCompleted" SET NOT NULL;
