-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'ADMIN_LTMNU', 'PENGURUS_MASJID');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('MENUNGGU_VERIFIKASI_EMAIL', 'MENUNGGU_PERSETUJUAN', 'AKTIF', 'NONAKTIF', 'DITOLAK');

-- CreateEnum
CREATE TYPE "AuthTokenType" AS ENUM ('EMAIL_VERIFICATION', 'PASSWORD_RESET');

-- CreateEnum
CREATE TYPE "WorshipPlaceType" AS ENUM ('MASJID', 'MUSHOLLA');

-- CreateEnum
CREATE TYPE "DataCompletionStatus" AS ENUM ('BELUM_MENGISI', 'DRAFT', 'LENGKAP');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('BELUM_MENGISI', 'DRAFT', 'DIAJUKAN', 'DALAM_PEMERIKSAAN', 'DIREKOMENDASIKAN', 'PERLU_REVISI', 'TERVERIFIKASI', 'DITOLAK', 'NONAKTIF');

-- CreateEnum
CREATE TYPE "PublicationStatus" AS ENUM ('BELUM_DIAJUKAN', 'MENUNGGU_PERSETUJUAN', 'DISETUJUI', 'DITOLAK');

-- CreateEnum
CREATE TYPE "DocumentCategory" AS ENUM ('FOTO_UTAMA', 'LOGO_MASJID', 'FOTO_RUANG_UTAMA', 'FOTO_WUDU', 'FOTO_RUANG_PEREMPUAN', 'FOTO_FASILITAS_LAIN', 'SK_PENGURUS', 'LEGALITAS', 'LAINNYA');

-- CreateEnum
CREATE TYPE "NuOrgType" AS ENUM ('NU', 'BANOM', 'LEMBAGA');

-- CreateEnum
CREATE TYPE "BrandingRequestType" AS ENUM ('QR_CODE_LTMNU', 'PLANG_PAPANISASI');

-- CreateEnum
CREATE TYPE "BrandingRequestStatus" AS ENUM ('DIAJUKAN', 'DIPROSES', 'SELESAI', 'DITOLAK');

-- CreateTable
CREATE TABLE "districts" (
    "code" VARCHAR(16) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "districts_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "sub_districts" (
    "code" VARCHAR(16) NOT NULL,
    "district_code" VARCHAR(16) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sub_districts_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "reference_items" (
    "id" UUID NOT NULL,
    "type" VARCHAR(64) NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "label" VARCHAR(150) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reference_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "facility_masters" (
    "id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "default_unit" VARCHAR(32) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "facility_masters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "phone" VARCHAR(32),
    "password_hash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'PENGURUS_MASJID',
    "status" "AccountStatus" NOT NULL DEFAULT 'MENUNGGU_VERIFIKASI_EMAIL',
    "session_version" INTEGER NOT NULL DEFAULT 1,
    "mosque_id" UUID,
    "email_verified_at" TIMESTAMP(3),
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "type" "AuthTokenType" NOT NULL,
    "token_hash" VARCHAR(128) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lock_until" TIMESTAMP(3),
    "consumed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mosques" (
    "id" UUID NOT NULL,
    "ltmnu_code" VARCHAR(32) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "popular_name" VARCHAR(200),
    "type" "WorshipPlaceType" NOT NULL DEFAULT 'MASJID',
    "founded_year" INTEGER,
    "simas_registered" BOOLEAN NOT NULL DEFAULT false,
    "simas_number" VARCHAR(64),
    "short_description" TEXT,
    "district_code" VARCHAR(16) NOT NULL,
    "sub_district_code" VARCHAR(16) NOT NULL,
    "full_address" TEXT NOT NULL,
    "postal_code" VARCHAR(10),
    "google_maps_url" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "phone" VARCHAR(32),
    "email" VARCHAR(255),
    "founders" TEXT,
    "history" TEXT,
    "land_status" VARCHAR(100),
    "land_area_sqm" DOUBLE PRECISION,
    "building_status" VARCHAR(100),
    "aiw_certificate_number" VARCHAR(100),
    "ke_nuan_identity" VARCHAR(120),
    "fiqh_madzhab" VARCHAR(120),
    "aqidah_guideline" VARCHAR(120),
    "tasawuf_reference" VARCHAR(120),
    "typology" VARCHAR(120),
    "capacity" INTEGER,
    "completion_percentage" INTEGER NOT NULL DEFAULT 0,
    "data_completion_status" "DataCompletionStatus" NOT NULL DEFAULT 'BELUM_MENGISI',
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'BELUM_MENGISI',
    "publication_status" "PublicationStatus" NOT NULL DEFAULT 'BELUM_DIAJUKAN',
    "version" INTEGER NOT NULL DEFAULT 1,
    "submitted_at" TIMESTAMP(3),
    "verified_at" TIMESTAMP(3),
    "published_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mosques_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mosque_ke_nuan_items" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "category" VARCHAR(64) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mosque_ke_nuan_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mosque_characteristics" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "category" VARCHAR(64) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mosque_characteristics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mosque_documents" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "category" "DocumentCategory" NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "storage_key" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(120) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mosque_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mosque_social_media" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "platform" VARCHAR(32) NOT NULL,
    "handle_or_url" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mosque_social_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mosque_version_histories" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "changed_by_id" UUID NOT NULL,
    "reason" VARCHAR(255),
    "old_data" JSONB NOT NULL,
    "new_data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mosque_version_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification_logs" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "from_status" "VerificationStatus" NOT NULL,
    "to_status" "VerificationStatus" NOT NULL,
    "admin_id" UUID,
    "super_admin_id" UUID,
    "notes" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "verification_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "takmirs" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "full_name" VARCHAR(150) NOT NULL,
    "gender" VARCHAR(24),
    "birth_place" VARCHAR(100),
    "birth_date" TIMESTAMP(3),
    "last_education" VARCHAR(64),
    "pesantren_education" BOOLEAN NOT NULL DEFAULT false,
    "pesantren_name" VARCHAR(150),
    "phone" VARCHAR(32) NOT NULL,
    "address" TEXT,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "takmirs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "takmir_positions" (
    "id" UUID NOT NULL,
    "takmir_id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "primary_role" VARCHAR(100) NOT NULL,
    "bidang" TEXT[],
    "additional_tasks" TEXT,
    "service_period" VARCHAR(64),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "competencies" TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "takmir_positions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "takmir_nu_amanahs" (
    "id" UUID NOT NULL,
    "takmir_id" UUID NOT NULL,
    "org_type" "NuOrgType" NOT NULL,
    "org_name" VARCHAR(120) NOT NULL,
    "org_level" VARCHAR(64) NOT NULL,
    "position" VARCHAR(120) NOT NULL,
    "service_period" VARCHAR(64),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "takmir_nu_amanahs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mosque_facilities" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "unit" VARCHAR(32) NOT NULL,
    "qty" INTEGER NOT NULL DEFAULT 0,
    "condition" VARCHAR(64),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mosque_facilities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "branding_requests" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "requested_by_id" UUID NOT NULL,
    "type" "BrandingRequestType" NOT NULL,
    "status" "BrandingRequestStatus" NOT NULL DEFAULT 'DIAJUKAN',
    "notes" TEXT,
    "admin_notes" TEXT,
    "processed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "branding_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mosque_activity_assessments" (
    "id" UUID NOT NULL,
    "mosque_id" UUID NOT NULL,
    "section_code" VARCHAR(8) NOT NULL,
    "question_code" VARCHAR(16) NOT NULL,
    "answer" BOOLEAN NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mosque_activity_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "action" VARCHAR(100) NOT NULL,
    "entity_type" VARCHAR(64) NOT NULL,
    "entity_id" VARCHAR(64),
    "user_id" UUID,
    "mosque_id" UUID,
    "ip_hash" VARCHAR(128),
    "user_agent" VARCHAR(512),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "districts_name_key" ON "districts"("name");

-- CreateIndex
CREATE INDEX "sub_districts_district_code_idx" ON "sub_districts"("district_code");

-- CreateIndex
CREATE UNIQUE INDEX "sub_districts_district_code_name_key" ON "sub_districts"("district_code", "name");

-- CreateIndex
CREATE INDEX "reference_items_type_is_active_idx" ON "reference_items"("type", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "reference_items_type_code_key" ON "reference_items"("type", "code");

-- CreateIndex
CREATE UNIQUE INDEX "facility_masters_code_key" ON "facility_masters"("code");

-- CreateIndex
CREATE INDEX "facility_masters_category_is_active_idx" ON "facility_masters"("category", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "users_role_status_idx" ON "users"("role", "status");

-- CreateIndex
CREATE INDEX "users_mosque_id_idx" ON "users"("mosque_id");

-- CreateIndex
CREATE INDEX "auth_tokens_user_id_type_idx" ON "auth_tokens"("user_id", "type");

-- CreateIndex
CREATE INDEX "auth_tokens_expires_at_idx" ON "auth_tokens"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "mosques_ltmnu_code_key" ON "mosques"("ltmnu_code");

-- CreateIndex
CREATE INDEX "mosques_verification_status_publication_status_idx" ON "mosques"("verification_status", "publication_status");

-- CreateIndex
CREATE INDEX "mosques_district_code_sub_district_code_idx" ON "mosques"("district_code", "sub_district_code");

-- CreateIndex
CREATE UNIQUE INDEX "mosque_ke_nuan_items_mosque_id_category_name_key" ON "mosque_ke_nuan_items"("mosque_id", "category", "name");

-- CreateIndex
CREATE UNIQUE INDEX "mosque_characteristics_mosque_id_category_name_key" ON "mosque_characteristics"("mosque_id", "category", "name");

-- CreateIndex
CREATE INDEX "mosque_documents_mosque_id_category_idx" ON "mosque_documents"("mosque_id", "category");

-- CreateIndex
CREATE UNIQUE INDEX "mosque_social_media_mosque_id_platform_key" ON "mosque_social_media"("mosque_id", "platform");

-- CreateIndex
CREATE INDEX "mosque_version_histories_mosque_id_version_idx" ON "mosque_version_histories"("mosque_id", "version");

-- CreateIndex
CREATE INDEX "verification_logs_mosque_id_created_at_idx" ON "verification_logs"("mosque_id", "created_at");

-- CreateIndex
CREATE INDEX "takmirs_mosque_id_deleted_at_idx" ON "takmirs"("mosque_id", "deleted_at");

-- CreateIndex
CREATE INDEX "takmir_positions_mosque_id_is_active_idx" ON "takmir_positions"("mosque_id", "is_active");

-- CreateIndex
CREATE INDEX "takmir_positions_takmir_id_idx" ON "takmir_positions"("takmir_id");

-- CreateIndex
CREATE INDEX "takmir_nu_amanahs_takmir_id_idx" ON "takmir_nu_amanahs"("takmir_id");

-- CreateIndex
CREATE INDEX "mosque_facilities_mosque_id_category_idx" ON "mosque_facilities"("mosque_id", "category");

-- CreateIndex
CREATE INDEX "branding_requests_mosque_id_status_idx" ON "branding_requests"("mosque_id", "status");

-- CreateIndex
CREATE INDEX "mosque_activity_assessments_mosque_id_section_code_idx" ON "mosque_activity_assessments"("mosque_id", "section_code");

-- CreateIndex
CREATE UNIQUE INDEX "mosque_activity_assessments_mosque_id_question_code_key" ON "mosque_activity_assessments"("mosque_id", "question_code");

-- CreateIndex
CREATE INDEX "audit_logs_mosque_id_created_at_idx" ON "audit_logs"("mosque_id", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_user_id_created_at_idx" ON "audit_logs"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_action_created_at_idx" ON "audit_logs"("action", "created_at");

-- AddForeignKey
ALTER TABLE "sub_districts" ADD CONSTRAINT "sub_districts_district_code_fkey" FOREIGN KEY ("district_code") REFERENCES "districts"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "auth_tokens" ADD CONSTRAINT "auth_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosques" ADD CONSTRAINT "mosques_district_code_fkey" FOREIGN KEY ("district_code") REFERENCES "districts"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosques" ADD CONSTRAINT "mosques_sub_district_code_fkey" FOREIGN KEY ("sub_district_code") REFERENCES "sub_districts"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosque_ke_nuan_items" ADD CONSTRAINT "mosque_ke_nuan_items_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosque_characteristics" ADD CONSTRAINT "mosque_characteristics_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosque_documents" ADD CONSTRAINT "mosque_documents_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosque_social_media" ADD CONSTRAINT "mosque_social_media_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosque_version_histories" ADD CONSTRAINT "mosque_version_histories_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosque_version_histories" ADD CONSTRAINT "mosque_version_histories_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verification_logs" ADD CONSTRAINT "verification_logs_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verification_logs" ADD CONSTRAINT "verification_logs_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verification_logs" ADD CONSTRAINT "verification_logs_super_admin_id_fkey" FOREIGN KEY ("super_admin_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "takmirs" ADD CONSTRAINT "takmirs_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "takmir_positions" ADD CONSTRAINT "takmir_positions_takmir_id_fkey" FOREIGN KEY ("takmir_id") REFERENCES "takmirs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "takmir_positions" ADD CONSTRAINT "takmir_positions_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "takmir_nu_amanahs" ADD CONSTRAINT "takmir_nu_amanahs_takmir_id_fkey" FOREIGN KEY ("takmir_id") REFERENCES "takmirs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosque_facilities" ADD CONSTRAINT "mosque_facilities_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branding_requests" ADD CONSTRAINT "branding_requests_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branding_requests" ADD CONSTRAINT "branding_requests_requested_by_id_fkey" FOREIGN KEY ("requested_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mosque_activity_assessments" ADD CONSTRAINT "mosque_activity_assessments_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_mosque_id_fkey" FOREIGN KEY ("mosque_id") REFERENCES "mosques"("id") ON DELETE SET NULL ON UPDATE CASCADE;
