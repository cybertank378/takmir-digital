-- Enhance notifications table for dual-channel WAHA + Dashboard workflow & persistent async retry queue
ALTER TABLE "notifications"
    ADD COLUMN IF NOT EXISTS "role_target" "UserRole",
    ADD COLUMN IF NOT EXISTS "reference_id" UUID,
    ADD COLUMN IF NOT EXISTS "wa_attempts" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "wa_next_retry_at" TIMESTAMP(3);

-- Backfill role_target from users table for existing notification rows
UPDATE "notifications" n
SET "role_target" = u."role"
FROM "users" u
WHERE n."user_id" = u."id"
  AND n."role_target" IS NULL;

-- Drop old wa_status index if present and create optimized queue/filter indexes
DROP INDEX IF EXISTS "notifications_wa_status_created_at_idx";

CREATE INDEX IF NOT EXISTS "notifications_user_id_role_target_is_read_idx"
    ON "notifications"("user_id", "role_target", "is_read");

CREATE INDEX IF NOT EXISTS "notifications_reference_id_idx"
    ON "notifications"("reference_id");

CREATE INDEX IF NOT EXISTS "notifications_wa_status_wa_next_retry_at_created_at_idx"
    ON "notifications"("wa_status", "wa_next_retry_at", "created_at");
