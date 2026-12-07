-- AlterTable
ALTER TABLE "mosque_facilities" ADD COLUMN     "deleted_at" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "mosque_facilities_mosque_id_deleted_at_idx" ON "mosque_facilities"("mosque_id", "deleted_at");
