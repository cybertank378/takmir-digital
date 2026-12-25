-- AlterTable
ALTER TABLE "districts" ADD COLUMN IF NOT EXISTS "is_active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "sub_districts" ADD COLUMN IF NOT EXISTS "is_active" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE IF NOT EXISTS "activity_indicators" (
    "id" UUID NOT NULL,
    "section_code" VARCHAR(8) NOT NULL,
    "section_title" VARCHAR(150) NOT NULL,
    "question_code" VARCHAR(16) NOT NULL,
    "label" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "activity_indicators_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "districts_is_active_idx" ON "districts"("is_active");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "sub_districts_district_code_is_active_idx" ON "sub_districts"("district_code", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "activity_indicators_question_code_key" ON "activity_indicators"("question_code");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "activity_indicators_section_code_is_active_idx" ON "activity_indicators"("section_code", "is_active");
