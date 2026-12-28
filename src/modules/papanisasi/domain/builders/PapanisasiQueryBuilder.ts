import type { Prisma } from "@/libs/prisma";
import type { PaginatePapanisasisRequestDTO } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type {
  CreatePapanisasiPersistenceInput,
  ReviewPapanisasiPersistenceInput,
} from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import type { NormalizedPapanisasiQuery } from "@/modules/papanisasi/domain/types/PapanisasiFilter";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

export const PAPANISASI_INCLUDE = {
  mosque: {
    select: {
      name: true,
      ltmnuCode: true,
      districtCode: true,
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

export type PapanisasiRowWithRelations = Prisma.PapanisasiRequestGetPayload<{
  include: typeof PAPANISASI_INCLUDE;
}>;

export const PAPANISASI_PHOTO_WITH_MOSQUE_INCLUDE = {
  papanisasiRequest: {
    select: { mosqueId: true },
  },
} satisfies Prisma.PapanisasiPhotoInclude;

export type PapanisasiPhotoWithMosqueRow = Prisma.PapanisasiPhotoGetPayload<{
  include: typeof PAPANISASI_PHOTO_WITH_MOSQUE_INCLUDE;
}>;

export function buildPapanisasiQuery(
  dto: PaginatePapanisasisRequestDTO,
): NormalizedPapanisasiQuery {
  const rawPage = Number.isFinite(dto.page) ? Math.floor(dto.page ?? DEFAULT_PAGE) : DEFAULT_PAGE;
  const rawLimit = Number.isFinite(dto.limit)
    ? Math.floor(dto.limit ?? DEFAULT_LIMIT)
    : DEFAULT_LIMIT;

  return {
    page: Math.max(1, rawPage),
    limit: Math.min(MAX_LIMIT, Math.max(1, rawLimit)),
    search: dto.search?.trim() || undefined,
    status: dto.status || undefined,
    mosqueId: dto.mosqueId?.trim() || undefined,
  };
}

export function buildFindMosquePapanisasiEligibilityArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    select: {
      id: true,
      name: true,
      ltmnuCode: true,
      districtCode: true,
      verificationStatus: true,
    },
  } satisfies Prisma.MosqueFindUniqueArgs;
}

export function buildHasActivePapanisasiRequestArgs(mosqueId: string) {
  return {
    where: {
      mosqueId,
      status: { in: ["MENUNGGU_PERSETUJUAN", "DISETUJUI"] },
    },
  } satisfies Prisma.PapanisasiRequestCountArgs;
}

export function buildCreatePapanisasiWithPhotosArgs(input: CreatePapanisasiPersistenceInput) {
  return {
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
  } satisfies Prisma.PapanisasiRequestCreateArgs;
}

export function buildFindPapanisasiByIdArgs(id: string) {
  return {
    where: { id },
    include: PAPANISASI_INCLUDE,
  } satisfies Prisma.PapanisasiRequestFindUniqueArgs;
}

export function buildPaginatePapanisasisArgs(query: NormalizedPapanisasiQuery) {
  const where: Prisma.PapanisasiRequestWhereInput = {};

  if (query.status) {
    where.status = query.status;
  }

  if (query.mosqueId) {
    where.mosqueId = query.mosqueId;
  }

  if (query.districtCode) {
    where.mosque = { is: { districtCode: query.districtCode } };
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

  return {
    findManyArgs: {
      where,
      include: PAPANISASI_INCLUDE,
      orderBy: [{ submittedAt: "desc" as const }, { id: "desc" as const }],
      skip,
      take: query.limit,
    } satisfies Prisma.PapanisasiRequestFindManyArgs,
    countArgs: { where } satisfies Prisma.PapanisasiRequestCountArgs,
  };
}

export function buildReviewPapanisasiUpdateArgs(input: ReviewPapanisasiPersistenceInput) {
  return {
    where: { id: input.id },
    data: {
      status: input.decision,
      reviewedById: input.reviewedById,
      reviewedAt: input.reviewedAt,
      reviewNotes: input.reviewNotes,
    },
    include: PAPANISASI_INCLUDE,
  } satisfies Prisma.PapanisasiRequestUpdateArgs;
}

export function buildUpdateMosqueLtmnuCodeArgs(mosqueId: string, ltmnuCode: string) {
  return {
    where: { id: mosqueId },
    data: { ltmnuCode },
  } satisfies Prisma.MosqueUpdateArgs;
}

export function buildFindPapanisasiPhotoByIdArgs(id: string) {
  return {
    where: { id },
    include: PAPANISASI_PHOTO_WITH_MOSQUE_INCLUDE,
  } satisfies Prisma.PapanisasiPhotoFindUniqueArgs;
}
