import "dotenv/config";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { Prisma } from "@prisma/client";
import {
    type LtmnuRegistrationTier,
    upgradeLtmnuRegistrationTier,
} from "../../src/modules/mosques/domain/utils/ltmnuCodeGenerator";
import { createSeedPrismaClient } from "./lib/prisma";

interface BackupPayload {
    readonly version: number;
    readonly exportedAt: string;
    readonly data: {
        readonly districts?: Prisma.DistrictCreateManyInput[];
        readonly subDistricts?: Prisma.SubDistrictCreateManyInput[];
        readonly referenceItems?: Array<Record<string, unknown>>;
        readonly facilityMasters?: Prisma.FacilityMasterCreateManyInput[];
        readonly mosques?: Prisma.MosqueCreateManyInput[];
        readonly users?: Prisma.UserCreateManyInput[];
        readonly mosqueKeNuanItems?: Prisma.MosqueKeNuanItemCreateManyInput[];
        readonly mosqueCharacteristics?: Prisma.MosqueCharacteristicCreateManyInput[];
        readonly mosqueDocuments?: Prisma.MosqueDocumentCreateManyInput[];
        readonly mosqueSocialMedia?: Prisma.MosqueSocialMediaCreateManyInput[];
        readonly mosqueVersionHistories?: Array<Record<string, unknown>>;
        readonly verificationLogs?: Prisma.VerificationLogCreateManyInput[];
        readonly takmirs?: Prisma.TakmirCreateManyInput[];
        readonly takmirPositions?: Prisma.TakmirPositionCreateManyInput[];
        readonly takmirNuAmanahs?: Prisma.TakmirNuAmanahCreateManyInput[];
        readonly mosqueFacilities?: Prisma.MosqueFacilityCreateManyInput[];
        readonly brandingRequests?: Prisma.BrandingRequestCreateManyInput[];
        readonly publicationRequests?: Prisma.PublicationRequestCreateManyInput[];
        readonly publicationEvidences?: Prisma.PublicationEvidenceCreateManyInput[];
        readonly papanisasiRequests?: Prisma.PapanisasiRequestCreateManyInput[];
        readonly papanisasiPhotos?: Prisma.PapanisasiPhotoCreateManyInput[];
        readonly mosqueActivityAssessments?: Prisma.MosqueActivityAssessmentCreateManyInput[];
        readonly notifications?: Array<Record<string, unknown>>;
        readonly auditLogs?: Array<Record<string, unknown>>;
    };
}

function resolveRestoredMosqueTier(
    mosque: Prisma.MosqueCreateManyInput,
    data: BackupPayload["data"],
): LtmnuRegistrationTier {
    const mosqueId = mosque.id;
    if (!mosqueId) {
        return mosque.publicationStatus === "DISETUJUI" ? "T2" : "T1";
    }

    const hasApprovedPapanisasi =
        data.papanisasiRequests?.some(
            (req) => req.mosqueId === mosqueId && req.status === "DISETUJUI",
        ) ?? false;
    const hasCompletedPlang =
        data.brandingRequests?.some(
            (req) =>
                req.mosqueId === mosqueId &&
                req.type === "PLANG_PAPANISASI" &&
                req.status === "SELESAI",
        ) ?? false;

    if (hasApprovedPapanisasi || hasCompletedPlang) {
        return "T3";
    }

    const hasCompletedQr =
        data.brandingRequests?.some(
            (req) =>
                req.mosqueId === mosqueId &&
                req.type === "QR_CODE_LTMNU" &&
                req.status === "SELESAI",
        ) ?? false;

    if (mosque.publicationStatus === "DISETUJUI" || hasCompletedQr) {
        return "T2";
    }

    return "T1";
}

function toNullableJsonInput(
    value: unknown,
): Prisma.NullableJsonNullValueInput | Prisma.InputJsonValue {
    if (value === null || value === undefined) {
        return Prisma.JsonNull;
    }
    return value as Prisma.InputJsonValue;
}

function toJsonInput(value: unknown): Prisma.InputJsonValue {
    return (value ?? {}) as Prisma.InputJsonValue;
}

async function resolveRestoreOptions(): Promise<{
    readonly filePath: string;
    readonly isClean: boolean;
}> {
    const args = process.argv.slice(2);
    const cliClean = args.includes("--clean");
    const cliFile = args.find((arg) => !arg.startsWith("--"));

    if (cliFile) {
        return {
            filePath: path.resolve(process.cwd(), cliFile),
            isClean: cliClean,
        };
    }

    const backupDir = path.resolve(process.cwd(), "backups");
    let entries: string[] = [];

    try {
        entries = await readdir(backupDir);
    } catch {
        throw new Error(
            "Folder backups/ belum ditemukan. Jalankan `npm run db:backup` terlebih dahulu.",
        );
    }

    const jsonFiles = entries.filter((name) => name.endsWith(".json"));
    if (jsonFiles.length === 0) {
        throw new Error(
            "Tidak ada file backup (.json) di folder backups/. Jalankan `npm run db:backup` terlebih dahulu.",
        );
    }

    const withStats = await Promise.all(
        jsonFiles.map(async (name) => {
            const fullPath = path.join(backupDir, name);
            const info = await stat(fullPath);
            return { name, fullPath, mtimeMs: info.mtimeMs };
        }),
    );

    withStats.sort((a, b) => b.mtimeMs - a.mtimeMs);
    const recentFiles = withStats.slice(0, 10);

    console.info("\nDaftar file backup tersedia:");
    recentFiles.forEach((file, idx) => {
        const tag = idx === 0 ? " (terbaru)" : "";
        console.info(`  [${idx + 1}] ${file.name}${tag}`);
    });

    const rl = createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    try {
        const pickAnswer = await rl.question("\nPilih nomor file backup [1]: ");
        const trimmedPick = pickAnswer.trim();
        const selectedIndex = trimmedPick.length > 0 ? Number.parseInt(trimmedPick, 10) - 1 : 0;

        if (
            Number.isNaN(selectedIndex) ||
            selectedIndex < 0 ||
            selectedIndex >= recentFiles.length
        ) {
            throw new Error("Nomor pilihan file backup tidak valid.");
        }

        const selectedFile = recentFiles[selectedIndex];
        if (!selectedFile) {
            throw new Error("File backup tidak ditemukan.");
        }

        let isClean = cliClean;
        if (!cliClean) {
            const cleanAnswer = await rl.question(
                "Hapus seluruh data lama sebelum restore (--clean)? (y/N) [N]: ",
            );
            const normalized = cleanAnswer.trim().toLowerCase();
            isClean = normalized === "y" || normalized === "yes";
        }

        return {
            filePath: selectedFile.fullPath,
            isClean,
        };
    } finally {
        rl.close();
    }
}

async function restoreDatabase() {
    const { filePath, isClean } = await resolveRestoreOptions();
    const rawContent = await readFile(filePath, "utf8");
    const payload = JSON.parse(rawContent) as BackupPayload;
    const { data } = payload;

    const prisma = createSeedPrismaClient();

    try {
        const existingTableRows = await prisma.$queryRaw<Array<{ table_name: string }>>`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = current_schema()
        AND table_type = 'BASE TABLE'
    `;
        const existingTables = new Set(existingTableRows.map((row) => row.table_name));
        const skippedTables = new Set<string>();

        const hasTable = (tableName: string): boolean => {
            if (existingTables.has(tableName)) {
                return true;
            }
            skippedTables.add(tableName);
            return false;
        };

        if (
            (existingTables.has("papanisasi_photos") && !prisma.papanisasiPhoto) ||
            (existingTables.has("papanisasi_requests") && !prisma.papanisasiRequest)
        ) {
            throw new Error(
                "Prisma Client di node_modules belum sinkron dengan schema terbaru (model Papanisasi belum ter-generate). Jalankan `npx prisma generate` terlebih dahulu, lalu ulangi `npm run db:restore`.",
            );
        }

        await prisma.$transaction(
            async (tx) => {
                if (isClean) {
                    console.info("[db:restore] Mode --clean aktif: menghapus data lama...");
                    if (hasTable("audit_logs")) await tx.auditLog.deleteMany();
                    if (hasTable("notifications")) await tx.notification.deleteMany();
                    if (hasTable("mosque_activity_assessments")) {
                        await tx.mosqueActivityAssessment.deleteMany();
                    }
                    if (hasTable("papanisasi_photos")) await tx.papanisasiPhoto.deleteMany();
                    if (hasTable("papanisasi_requests")) await tx.papanisasiRequest.deleteMany();
                    if (hasTable("publication_evidences")) await tx.publicationEvidence.deleteMany();
                    if (hasTable("publication_requests")) await tx.publicationRequest.deleteMany();
                    if (hasTable("branding_requests")) await tx.brandingRequest.deleteMany();
                    if (hasTable("mosque_facilities")) await tx.mosqueFacility.deleteMany();
                    if (hasTable("takmir_nu_amanahs")) await tx.takmirNuAmanah.deleteMany();
                    if (hasTable("takmir_positions")) await tx.takmirPosition.deleteMany();
                    if (hasTable("takmirs")) await tx.takmir.deleteMany();
                    if (hasTable("verification_logs")) await tx.verificationLog.deleteMany();
                    if (hasTable("mosque_version_histories")) await tx.mosqueVersionHistory.deleteMany();
                    if (hasTable("mosque_social_media")) await tx.mosqueSocialMedia.deleteMany();
                    if (hasTable("mosque_documents")) await tx.mosqueDocument.deleteMany();
                    if (hasTable("mosque_characteristics")) await tx.mosqueCharacteristic.deleteMany();
                    if (hasTable("mosque_ke_nuan_items")) await tx.mosqueKeNuanItem.deleteMany();
                    if (hasTable("auth_tokens")) await tx.authToken.deleteMany();
                    if (hasTable("users")) await tx.user.deleteMany();
                    if (hasTable("mosques")) await tx.mosque.deleteMany();
                    if (hasTable("facility_masters")) await tx.facilityMaster.deleteMany();
                    if (hasTable("reference_items")) await tx.referenceItem.deleteMany();
                    if (hasTable("sub_districts")) await tx.subDistrict.deleteMany();
                    if (hasTable("districts")) await tx.district.deleteMany();
                }

                if (data.districts?.length && hasTable("districts")) {
                    await tx.district.createMany({ data: data.districts, skipDuplicates: true });
                }
                if (data.subDistricts?.length && hasTable("sub_districts")) {
                    await tx.subDistrict.createMany({ data: data.subDistricts, skipDuplicates: true });
                }
                if (data.referenceItems?.length && hasTable("reference_items")) {
                    await tx.referenceItem.createMany({
                        data: data.referenceItems.map((item) => ({
                            ...(item as unknown as Prisma.ReferenceItemCreateManyInput),
                            metadata: toNullableJsonInput(item.metadata),
                        })),
                        skipDuplicates: true,
                    });
                }
                if (data.facilityMasters?.length && hasTable("facility_masters")) {
                    await tx.facilityMaster.createMany({ data: data.facilityMasters, skipDuplicates: true });
                }
                if (data.mosques?.length && hasTable("mosques")) {
                    await tx.mosque.createMany({
                        data: data.mosques.map((mosque) => ({
                            ...mosque,
                            ltmnuCode: upgradeLtmnuRegistrationTier(
                                mosque.ltmnuCode,
                                resolveRestoredMosqueTier(mosque, data),
                            ),
                        })),
                        skipDuplicates: true,
                    });
                }
                if (data.users?.length && hasTable("users")) {
                    await tx.user.createMany({ data: data.users, skipDuplicates: true });
                }
                if (data.mosqueKeNuanItems?.length && hasTable("mosque_ke_nuan_items")) {
                    await tx.mosqueKeNuanItem.createMany({
                        data: data.mosqueKeNuanItems,
                        skipDuplicates: true,
                    });
                }
                if (data.mosqueCharacteristics?.length && hasTable("mosque_characteristics")) {
                    await tx.mosqueCharacteristic.createMany({
                        data: data.mosqueCharacteristics,
                        skipDuplicates: true,
                    });
                }
                if (data.mosqueDocuments?.length && hasTable("mosque_documents")) {
                    await tx.mosqueDocument.createMany({ data: data.mosqueDocuments, skipDuplicates: true });
                }
                if (data.mosqueSocialMedia?.length && hasTable("mosque_social_media")) {
                    await tx.mosqueSocialMedia.createMany({
                        data: data.mosqueSocialMedia,
                        skipDuplicates: true,
                    });
                }
                if (data.mosqueVersionHistories?.length && hasTable("mosque_version_histories")) {
                    await tx.mosqueVersionHistory.createMany({
                        data: data.mosqueVersionHistories.map((item) => ({
                            ...(item as unknown as Prisma.MosqueVersionHistoryCreateManyInput),
                            oldData: toJsonInput(item.oldData),
                            newData: toJsonInput(item.newData),
                        })),
                        skipDuplicates: true,
                    });
                }
                if (data.verificationLogs?.length && hasTable("verification_logs")) {
                    await tx.verificationLog.createMany({ data: data.verificationLogs, skipDuplicates: true });
                }
                if (data.takmirs?.length && hasTable("takmirs")) {
                    await tx.takmir.createMany({ data: data.takmirs, skipDuplicates: true });
                }
                if (data.takmirPositions?.length && hasTable("takmir_positions")) {
                    await tx.takmirPosition.createMany({ data: data.takmirPositions, skipDuplicates: true });
                }
                if (data.takmirNuAmanahs?.length && hasTable("takmir_nu_amanahs")) {
                    await tx.takmirNuAmanah.createMany({ data: data.takmirNuAmanahs, skipDuplicates: true });
                }
                if (data.mosqueFacilities?.length && hasTable("mosque_facilities")) {
                    await tx.mosqueFacility.createMany({ data: data.mosqueFacilities, skipDuplicates: true });
                }
                if (data.brandingRequests?.length && hasTable("branding_requests")) {
                    await tx.brandingRequest.createMany({ data: data.brandingRequests, skipDuplicates: true });
                }
                if (data.publicationRequests?.length && hasTable("publication_requests")) {
                    await tx.publicationRequest.createMany({
                        data: data.publicationRequests,
                        skipDuplicates: true,
                    });
                }
                if (data.publicationEvidences?.length && hasTable("publication_evidences")) {
                    await tx.publicationEvidence.createMany({
                        data: data.publicationEvidences,
                        skipDuplicates: true,
                    });
                }
                if (data.papanisasiRequests?.length && hasTable("papanisasi_requests")) {
                    await tx.papanisasiRequest.createMany({
                        data: data.papanisasiRequests,
                        skipDuplicates: true,
                    });
                }
                if (data.papanisasiPhotos?.length && hasTable("papanisasi_photos")) {
                    await tx.papanisasiPhoto.createMany({
                        data: data.papanisasiPhotos,
                        skipDuplicates: true,
                    });
                }
                if (data.mosqueActivityAssessments?.length && hasTable("mosque_activity_assessments")) {
                    await tx.mosqueActivityAssessment.createMany({
                        data: data.mosqueActivityAssessments,
                        skipDuplicates: true,
                    });
                }
                if (data.notifications?.length && hasTable("notifications")) {
                    await tx.notification.createMany({
                        data: data.notifications.map((item) => ({
                            ...(item as unknown as Prisma.NotificationCreateManyInput),
                            metadata: toNullableJsonInput(item.metadata),
                        })),
                        skipDuplicates: true,
                    });
                }
                if (data.auditLogs?.length && hasTable("audit_logs")) {
                    await tx.auditLog.createMany({
                        data: data.auditLogs.map((item) => ({
                            ...(item as unknown as Prisma.AuditLogCreateManyInput),
                            metadata: toNullableJsonInput(item.metadata),
                        })),
                        skipDuplicates: true,
                    });
                }
            },
            { timeout: 60_000 },
        );

        if (skippedTables.size > 0) {
            console.warn(
                `[db:restore] Tabel berikut belum ada di database sehingga dilewati: ${Array.from(skippedTables).join(", ")}`,
            );
        }

        console.info(
            `\n[db:restore] Restore selesai dari: ${path.basename(filePath)} (${payload.exportedAt}).`,
        );
    } finally {
        await prisma.$disconnect();
    }
}

restoreDatabase().catch((error: unknown) => {
    console.error("[db:restore] Gagal melakukan restore:", error);
    process.exitCode = 1;
});