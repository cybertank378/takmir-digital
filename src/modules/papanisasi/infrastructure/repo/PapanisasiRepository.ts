import type { Prisma } from "@prisma/client";
import { prisma } from "@/libs/prisma";
import { upgradeLtmnuRegistrationTier } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";
import type {
  CreatePapanisasiPersistenceInput,
  PapanisasiRepositoryPort,
  ReviewPapanisasiPersistenceInput,
} from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import type { NormalizedPapanisasiQuery } from "@/modules/papanisasi/domain/types/PapanisasiFilter";
import type {
  MosquePapanisasiEligibility,
  PapanisasiPhotoRecord,
  PapanisasiRequestRecord,
} from "@/modules/papanisasi/domain/types/PapanisasiMetadata";

const PAPANISASI_INCLUDE = {
  mosque: {
    select: {
      name: true,
      ltmnuCode: true,
      district: { select: { name: true } },
    },
  },
  submittedBy: {
    select: { name: true },
  },
  reviewedBy: {
    select: { name: true },
  },
  photos: {
    orderBy: { sortOrder: "asc" as const },
  },
} satisfies Prisma.PapanisasiRequestInclude;

type PapanisasiRowWithRelations = Prisma.PapanisasiRequestGetPayload<{
  include: typeof PAPANISASI_INCLUDE;
}>;

function mapRowToRecord(row: PapanisasiRowWithRelations): PapanisasiRequestRecord {
  return {
    id: row.id,
    mosqueId: row.mosqueId,
    mosqueName: row.mosque.name,
    mosqueLtmnuCode: row.mosque.ltmnuCode,
    mosqueDistrictName: row.mosque.district.name,
    submittedById: row.submittedById,
    submittedByName: row.submittedBy.name,
    positionDescription: row.positionDescription,
    status: row.status,
    submittedAt: row.submittedAt,
    reviewedById: row.reviewedById,
    reviewedByName: row.reviewedBy?.name ?? null,
    reviewedAt: row.reviewedAt,
    reviewNotes: row.reviewNotes,
    photos: row.photos.map((photo) => ({
      id: photo.id,
      papanisasiRequestId: photo.papanisasiRequestId,
      mosqueId: row.mosqueId,
      storageKey: photo.storageKey,
      fileName: photo.fileName,
      mimeType: photo.mimeType,
      sizeBytes: photo.sizeBytes,
      sortOrder: photo.sortOrder,
      createdAt: photo.createdAt,
    })),
  };
}

export class PapanisasiRepository implements PapanisasiRepositoryPort {
  async findMosqueEligibility(mosqueId: string): Promise<MosquePapanisasiEligibility | null> {
    const mosque = await prisma.mosque.findUnique({
      where: { id: mosqueId },
      select: {
        id: true,
        name: true,
        ltmnuCode: true,
        verificationStatus: true,
      },
    });
    return mosque ?? null;
  }

  async hasActiveRequestForMosque(mosqueId: string): Promise<boolean> {
    const count = await prisma.papanisasiRequest.count({
      where: {
        mosqueId,
        status: { in: ["MENUNGGU_PERSETUJUAN", "DISETUJUI"] },
      },
    });
    return count > 0;
  }

  async createWithPhotos(input: CreatePapanisasiPersistenceInput): Promise<PapanisasiRequestRecord> {
    const row = await prisma.papanisasiRequest.create({
      data: {
        mosqueId: input.mosqueId,
        submittedById: input.submittedById,
        positionDescription: input.positionDescription,
        status: input.status,
        submittedAt: input.submittedAt,
        photos: {
          create: input.photos.map((photo) => ({
            storageKey: photo.storageKey,
            fileName: photo.fileName,
            mimeType: photo.mimeType,
            sizeBytes: photo.sizeBytes,
            sortOrder: photo.sortOrder,
          })),
        },
      },
      include: PAPANISASI_INCLUDE,
    });

    return mapRowToRecord(row);
  }

  async findById(id: string): Promise<PapanisasiRequestRecord | null> {
    const row = await prisma.papanisasiRequest.findUnique({
      where: { id },
      include: PAPANISASI_INCLUDE,
    });
    return row ? mapRowToRecord(row) : null;
  }

  async paginate(query: NormalizedPapanisasiQuery): Promise<{
    readonly items: readonly PapanisasiRequestRecord[];
    readonly total: number;
  }> {
    const where: Prisma.PapanisasiRequestWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.mosqueId) {
      where.mosqueId = query.mosqueId;
    }

    if (query.search) {
      where.OR = [
        { positionDescription: { contains: query.search, mode: "insensitive" } },
        { mosque: { name: { contains: query.search, mode: "insensitive" } } },
        { mosque: { ltmnuCode: { contains: query.search, mode: "insensitive" } } },
        { submittedBy: { name: { contains: query.search, mode: "insensitive" } } },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [rows, total] = await Promise.all([
      prisma.papanisasiRequest.findMany({
        where,
        include: PAPANISASI_INCLUDE,
        orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
        skip,
        take: query.limit,
      }),
      prisma.papanisasiRequest.count({ where }),
    ]);

    return {
      items: rows.map(mapRowToRecord),
      total,
    };
  }

  async review(input: ReviewPapanisasiPersistenceInput): Promise<PapanisasiRequestRecord> {
    const row = await prisma.$transaction(async (tx) => {
      const updated = await tx.papanisasiRequest.update({
        where: { id: input.id },
        data: {
          status: input.decision,
          reviewedById: input.reviewedById,
          reviewedAt: input.reviewedAt,
          reviewNotes: input.reviewNotes,
        },
        include: PAPANISASI_INCLUDE,
      });

      if (input.decision === "DISETUJUI") {
        const upgradedCode = upgradeLtmnuRegistrationTier(updated.mosque.ltmnuCode, "T3");
        if (upgradedCode !== updated.mosque.ltmnuCode) {
          await tx.mosque.update({
            where: { id: updated.mosqueId },
            data: { ltmnuCode: upgradedCode },
          });
          return {
            ...updated,
            mosque: {
              ...updated.mosque,
              ltmnuCode: upgradedCode,
            },
          };
        }
      }

      return updated;
    });

    return mapRowToRecord(row);
  }

  async findPhotoById(id: string): Promise<PapanisasiPhotoRecord | null> {
    const photo = await prisma.papanisasiPhoto.findUnique({
      where: { id },
      include: {
        papanisasiRequest: {
          select: { mosqueId: true },
        },
      },
    });

    if (!photo) return null;

    return {
      id: photo.id,
      papanisasiRequestId: photo.papanisasiRequestId,
      mosqueId: photo.papanisasiRequest.mosqueId,
      storageKey: photo.storageKey,
      fileName: photo.fileName,
      mimeType: photo.mimeType,
      sizeBytes: photo.sizeBytes,
      sortOrder: photo.sortOrder,
      createdAt: photo.createdAt,
    };
  }
}
