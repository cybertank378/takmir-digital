-- CreateEnum
CREATE TYPE "PapanisasiStatus" AS ENUM ('MENUNGGU_PERSETUJUAN', 'DISETUJUI', 'PERLU_REVISI', 'DITOLAK');

-- CreateTable
CREATE TABLE "papanisasi_requests" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "submitted_by_id" UUID NOT NULL,
    "position_description" TEXT NOT NULL,
    "status" "PapanisasiStatus" NOT NULL DEFAULT 'MENUNGGU_PERSETUJUAN',
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_by_id" UUID,
    "reviewed_at" TIMESTAMP(3),
    "review_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "papanisasi_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "papanisasi_photos" (
    "id" UUID NOT NULL,
    "papanisasi_request_id" UUID NOT NULL,
    "storage_key" VARCHAR(255) NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(120) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "papanisasi_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "papanisasi_requests_mosque_id_status_idx" ON "papanisasi_requests"("mosque_id", "status");

-- CreateIndex
CREATE INDEX "papanisasi_requests_status_submitted_at_idx" ON "papanisasi_requests"("status", "submitted_at");

-- CreateIndex
CREATE INDEX "papanisasi_photos_papanisasi_request_id_sort_order_idx" ON "papanisasi_photos"("papanisasi_request_id", "sort_order");

-- AddForeignKey
ALTER TABLE "papanisasi_requests" ADD CONSTRAINT "papanisasi_requests_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "papanisasi_requests" ADD CONSTRAINT "papanisasi_requests_submitted_by_id_fkey" FOREIGN KEY ("submitted_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "papanisasi_requests" ADD CONSTRAINT "papanisasi_requests_reviewed_by_id_fkey" FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "papanisasi_photos" ADD CONSTRAINT "papanisasi_photos_papanisasi_request_id_fkey" FOREIGN KEY ("papanisasi_request_id") REFERENCES "papanisasi_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
