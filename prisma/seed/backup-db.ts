import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Prisma, type PrismaClient } from "@prisma/client";
import { createSeedPrismaClient } from "./lib/prisma";

const MAX_TRANSIENT_RETRIES = 2;

function isTransientConnectionError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === "P1008" || error.code === "P1001" || error.code === "P1017";
  }
  const message = error instanceof Error ? error.message : String(error);
  return /SocketTimeout|Operation has timed out|ECONNRESET|ETIMEDOUT/i.test(message);
}

function snakeToCamelKey(key: string): string {
  return key.replace(/_([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

function normalizeRawRows(rows: Array<Record<string, unknown>>): Array<Record<string, unknown>> {
  return rows.map((row) => {
    const normalized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(row)) {
      normalized[snakeToCamelKey(key)] = value;
    }
    return normalized;
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function safeFindMany<T>(
  prisma: PrismaClient,
  tableName: string,
  query: () => Promise<T[]>,
): Promise<T[]> {
  let attempt = 0;

  while (true) {
    try {
      return await query();
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2021") {
          console.warn(`[db:backup] Tabel "${tableName}" belum ada di database, dilewati.`);
          return [];
        }

        if (error.code === "P2022") {
          console.warn(
            `[db:backup] Kolom pada "${tableName}" belum sinkron dengan schema (P2022); menggunakan fallback raw SELECT *.`,
          );
          const rawRows = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
            `SELECT * FROM "${tableName}"`,
          );
          return normalizeRawRows(rawRows) as unknown as T[];
        }
      }

      if (attempt < MAX_TRANSIENT_RETRIES && isTransientConnectionError(error)) {
        attempt += 1;
        const delayMs = attempt * 1000;
        console.warn(
          `[db:backup] Koneksi timeout pada "${tableName}", mencoba ulang (${attempt}/${MAX_TRANSIENT_RETRIES}) dalam ${delayMs}ms...`,
        );
        await sleep(delayMs);
        continue;
      }

      throw error;
    }
  }
}

async function backupDatabase() {
  const prisma = createSeedPrismaClient();

  try {
    const districts = await safeFindMany(prisma, "districts", () =>
      prisma.district.findMany({ orderBy: { code: "asc" } }),
    );
    const subDistricts = await safeFindMany(prisma, "sub_districts", () =>
      prisma.subDistrict.findMany({ orderBy: { code: "asc" } }),
    );
    const referenceItems = await safeFindMany(prisma, "reference_items", () =>
      prisma.referenceItem.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const facilityMasters = await safeFindMany(prisma, "facility_masters", () =>
      prisma.facilityMaster.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const activityIndicators = await safeFindMany(prisma, "activity_indicators", () =>
      prisma.activityIndicator.findMany({ orderBy: { sortOrder: "asc" } }),
    );
    const mosques = await safeFindMany(prisma, "mosques", () =>
      prisma.mosque.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const users = await safeFindMany(prisma, "users", () =>
      prisma.user.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const mosqueKeNuanItems = await safeFindMany(prisma, "mosque_ke_nuan_items", () =>
      prisma.mosqueKeNuanItem.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const mosqueCharacteristics = await safeFindMany(prisma, "mosque_characteristics", () =>
      prisma.mosqueCharacteristic.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const mosqueDocuments = await safeFindMany(prisma, "mosque_documents", () =>
      prisma.mosqueDocument.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const mosqueSocialMedia = await safeFindMany(prisma, "mosque_social_media", () =>
      prisma.mosqueSocialMedia.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const mosqueVersionHistories = await safeFindMany(prisma, "mosque_version_histories", () =>
      prisma.mosqueVersionHistory.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const verificationLogs = await safeFindMany(prisma, "verification_logs", () =>
      prisma.verificationLog.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const takmirs = await safeFindMany(prisma, "takmirs", () =>
      prisma.takmir.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const takmirPositions = await safeFindMany(prisma, "takmir_positions", () =>
      prisma.takmirPosition.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const takmirNuAmanahs = await safeFindMany(prisma, "takmir_nu_amanahs", () =>
      prisma.takmirNuAmanah.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const mosqueFacilities = await safeFindMany(prisma, "mosque_facilities", () =>
      prisma.mosqueFacility.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const brandingRequests = await safeFindMany(prisma, "branding_requests", () =>
      prisma.brandingRequest.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const publicationRequests = await safeFindMany(prisma, "publication_requests", () =>
      prisma.publicationRequest.findMany({ orderBy: { submittedAt: "asc" } }),
    );
    const publicationEvidences = await safeFindMany(prisma, "publication_evidences", () =>
      prisma.publicationEvidence.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const papanisasiRequests = await safeFindMany(prisma, "papanisasi_requests", () =>
      prisma.papanisasiRequest.findMany({ orderBy: { submittedAt: "asc" } }),
    );
    const papanisasiPhotos = await safeFindMany(prisma, "papanisasi_photos", () =>
      prisma.papanisasiPhoto.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const mosqueActivityAssessments = await safeFindMany(
      prisma,
      "mosque_activity_assessments",
      () => prisma.mosqueActivityAssessment.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const notifications = await safeFindMany(prisma, "notifications", () =>
      prisma.notification.findMany({ orderBy: { createdAt: "asc" } }),
    );
    const auditLogs = await safeFindMany(prisma, "audit_logs", () =>
      prisma.auditLog.findMany({ orderBy: { createdAt: "asc" } }),
    );

    const data = {
      districts,
      subDistricts,
      referenceItems,
      facilityMasters,
      activityIndicators,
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
      version: 3,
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
