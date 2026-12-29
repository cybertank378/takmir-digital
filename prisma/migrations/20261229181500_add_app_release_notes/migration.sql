-- CreateTable
CREATE TABLE "app_release_notes" (
    "id" UUID NOT NULL,
    "version" VARCHAR(32) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "highlights" JSONB NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "published_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_release_notes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "app_release_notes_version_key" ON "app_release_notes"("version");

-- CreateIndex
CREATE INDEX "app_release_notes_is_active_published_at_idx" ON "app_release_notes"("is_active", "published_at");

-- AddForeignKey
ALTER TABLE "app_release_notes" ADD CONSTRAINT "app_release_notes_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
