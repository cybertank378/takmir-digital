import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { createSeedPrismaClient } from "./lib/prisma";

async function safeFindMany<T>(tableName: string, query: () => Promise<T[]>): Promise<T[]> {
    try {
        return await query();
    } catch (error: unknown) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
            console.warn(`[db:backup] Tabel "${tableName}" belum ada di database, dilewati.`);
            return [];
        }
        throw error;
    }
}

async function backupDatabase() {
    const prisma = createSeedPrismaClient();

    try {
        const [
            districts,
            subDistricts,
            referenceItems,
            facilityMasters,
            mosques,
            users,
            mosqueKeNuanItems,
            mosqueCharacteristics,
            mosqueDocuments,
            mosqueSocialMedia,
            mosqueVersionHistories,
            verificationLogs,
            takmirs,
            takmirPositions,
            takmirNuAmanahs,
            mosqueFacilities,
            brandingRequests,
            publicationRequests,
            publicationEvidences,
            papanisasiRequests,
            papanisasiPhotos,
            mosqueActivityAssessments,
            notifications,
            auditLogs,
        ] = await Promise.all([
            safeFindMany("districts", () => prisma.district.findMany({ orderBy: { code: "asc" } })),
            safeFindMany("sub_districts", () => prisma.subDistrict.findMany({ orderBy: { code: "asc" } })),
            safeFindMany("reference_items", () => prisma.referenceItem.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("facility_masters", () => prisma.facilityMaster.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("mosques", () => prisma.mosque.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("users", () => prisma.user.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("mosque_ke_nuan_items", () => prisma.mosqueKeNuanItem.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("mosque_characteristics", () => prisma.mosqueCharacteristic.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("mosque_documents", () => prisma.mosqueDocument.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("mosque_social_media", () => prisma.mosqueSocialMedia.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("mosque_version_histories", () => prisma.mosqueVersionHistory.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("verification_logs", () => prisma.verificationLog.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("takmirs", () => prisma.takmir.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("takmir_positions", () => prisma.takmirPosition.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("takmir_nu_amanahs", () => prisma.takmirNuAmanah.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("mosque_facilities", () => prisma.mosqueFacility.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("branding_requests", () => prisma.brandingRequest.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("publication_requests", () => prisma.publicationRequest.findMany({ orderBy: { submittedAt: "asc" } })),
            safeFindMany("publication_evidences", () => prisma.publicationEvidence.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("papanisasi_requests", () => prisma.papanisasiRequest.findMany({ orderBy: { submittedAt: "asc" } })),
            safeFindMany("papanisasi_photos", () => prisma.papanisasiPhoto.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("mosque_activity_assessments", () => prisma.mosqueActivityAssessment.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("notifications", () => prisma.notification.findMany({ orderBy: { createdAt: "asc" } })),
            safeFindMany("audit_logs", () => prisma.auditLog.findMany({ orderBy: { createdAt: "asc" } })),
        ]);

        const data = {
            districts,
            subDistricts,
            referenceItems,
            facilityMasters,
            mosques,
            users,
            mosqueKeNuanItems,
            mosqueCharacteristics,
            mosqueDocuments,
            mosqueSocialMedia,
            mosqueVersionHistories,
            verificationLogs,
            takmirs,
            takmirPositions,
            takmirNuAmanahs,
            mosqueFacilities,
            brandingRequests,
            publicationRequests,
            publicationEvidences,
            papanisasiRequests,
            papanisasiPhotos,
            mosqueActivityAssessments,
            notifications,
            auditLogs,
        };

        const counts = Object.fromEntries(
            Object.entries(data).map(([table, rows]) => [table, rows.length]),
        );

        const payload = {
            version: 2,
            exportedAt: new Date().toISOString(),
            counts,
            data,
        };

        const backupDir = path.resolve(process.cwd(), "backups");
        await mkdir(backupDir, { recursive: true });

        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const filePath = path.join(backupDir, `takmir-digital-backup-${timestamp}.json`);

        await writeFile(filePath, JSON.stringify(payload, null, 2), "utf8");

        console.info("[db:backup] Backup berhasil disimpan:", filePath);
        console.info("[db:backup] Ringkasan jumlah baris:", counts);
    } finally {
        await prisma.$disconnect();
    }
}

backupDatabase().catch((error: unknown) => {
    console.error("[db:backup] Gagal melakukan backup:", error);
    process.exitCode = 1;
});