/*
  Warnings:

  - The values [FOTO_RUANG_UTAMA,FOTO_WUDU,FOTO_RUANG_PEREMPUAN,FOTO_FASILITAS_LAIN,SK_PENGURUS,LEGALITAS,LAINNYA] on the enum `DocumentCategory` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "DocumentCategory_new" AS ENUM ('FOTO_UTAMA', 'LOGO_MASJID', 'FOTO_PENGURUS_TAKMIR');
ALTER TABLE "mosque_documents" ALTER COLUMN "category" TYPE "DocumentCategory_new" USING ("category"::text::"DocumentCategory_new");
ALTER TYPE "DocumentCategory" RENAME TO "DocumentCategory_old";
ALTER TYPE "DocumentCategory_new" RENAME TO "DocumentCategory";
DROP TYPE "public"."DocumentCategory_old";
COMMIT;
