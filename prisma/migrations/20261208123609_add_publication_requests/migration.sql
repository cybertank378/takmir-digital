-- CreateTable
CREATE TABLE "publication_requests" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "submitted_by_id" UUID NOT NULL,
    "chronology" TEXT NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'MENUNGGU_PERSETUJUAN',
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sla_due_at" TIMESTAMP(3) NOT NULL,
    "reviewed_by_id" UUID,
    "reviewed_at" TIMESTAMP(3),
    "review_notes" TEXT,

    CONSTRAINT "publication_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "publication_evidences" (
    "id" UUID NOT NULL,
    "publication_request_id" UUID NOT NULL,
    "storage_key" VARCHAR(255) NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(120) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "publication_evidences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "publication_requests_mosque_id_status_idx" ON "publication_requests"("mosque_id", "status");

-- CreateIndex
CREATE INDEX "publication_requests_status_sla_due_at_idx" ON "publication_requests"("status", "sla_due_at");

-- CreateIndex
CREATE INDEX "publication_evidences_publication_request_id_sort_order_idx" ON "publication_evidences"("publication_request_id", "sort_order");

-- AddForeignKey
ALTER TABLE "publication_requests" ADD CONSTRAINT "publication_requests_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publication_requests" ADD CONSTRAINT "publication_requests_submitted_by_id_fkey" FOREIGN KEY ("submitted_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publication_requests" ADD CONSTRAINT "publication_requests_reviewed_by_id_fkey" FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publication_evidences" ADD CONSTRAINT "publication_evidences_publication_request_id_fkey" FOREIGN KEY ("publication_request_id") REFERENCES "publication_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
