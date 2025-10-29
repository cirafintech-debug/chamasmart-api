-- Redundant safety migration: ensure columns exist only if missing
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "address" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "nationalId" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "profileImageUrl" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "profileCompleted" BOOLEAN DEFAULT false;

-- Optional comment (no-op if already set)
-- COMMENT ON TABLE "User" IS 'Updated to include profile completion fields for ChamaSmart';
