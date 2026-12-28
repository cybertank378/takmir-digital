import { PublicationStatus } from "@/libs/enums";
import type { Prisma } from "@/libs/prisma";
import type {
  CreatePublicationPersistenceInput,
  ReviewPublicationPersistenceInput,
} from "@/modules/publication/domain/interfaces/PublicationInterfaces";
import type { PublicationFilter } from "@/modules/publication/domain/types/PublicationFilter";

export interface NormalizedPublicationQuery {
  readonly search?: string;
  readonly status?: PublicationFilter["status"];
  readonly mosqueId?: string;
  readonly districtCode?: string;
  readonly submittedById?: string;
  readonly overdueOnly: boolean;
  readonly page: number;
  readonly limit: number;
  readonly skip: number;
}

export function buildPublicationQuery(filter: PublicationFilter): NormalizedPublicationQuery {
  const page = Math.max(1, Math.floor(filter.page ?? 1));
  const limit = Math.min(50, Math.max(1, Math.floor(filter.limit ?? 10)));
  const search = filter.search?.trim() || undefined;

  return {
    search,
    status: filter.status,
    mosqueId: filter.mosqueId,
    districtCode: filter.districtCode?.trim() || undefined,
    submittedById: filter.submittedById,
    overdueOnly: Boolean(filter.overdueOnly),
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export const PUBLICATION_REQUEST_INCLUDE = {
  mosque: {
    select: {
      id: true,
      name: true,
      ltmnuCode: true,
      districtCode: true,
    },
  },
  submittedBy: {
    select: {
      id: true,
      name: true,
    },
  },
  reviewedBy: {
    select: {
      id: true,
      name: true,
    },
  },
  evidences: {
    orderBy: { sortOrder: "asc" as const },
  },
} satisfies Prisma.PublicationRequestInclude;

export type PublicationRequestRow = Prisma.PublicationRequestGetPayload<{
  include: typeof PUBLICATION_REQUEST_INCLUDE;
}>;

export type PublicationEvidenceRow = Prisma.PublicationEvidenceGetPayload<Record<string, never>>;

export function buildFindMosquePublicationEligibilityArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    select: {
      id: true,
      districtCode: true,
      verificationStatus: true,
      publicationStatus: true,
    },
  } satisfies Prisma.MosqueFindUniqueArgs;
}

export function buildHasPendingPublicationRequestArgs(mosqueId: string) {
  return {
    where: {
      mosqueId,
      status: PublicationStatus.MENUNGGU_PERSETUJUAN,
    },
  } satisfies Prisma.PublicationRequestCountArgs;
}

export function buildCreatePublicationWithEvidencesArgs(input: CreatePublicationPersistenceInput) {
  return {
    data: {
      mosqueId: input.mosqueId,
      submittedById: input.submittedById,
      chronology: input.chronology,
      status: input.status,
      submittedAt: input.submittedAt,
      slaDueAt: input.slaDueAt,
      evidences: {
        create: input.evidences.map((ev) => ({
          storageKey: ev.storageKey,
          fileName: ev.fileName,
          mimeType: ev.mimeType,
          sizeBytes: ev.sizeBytes,
          sortOrder: ev.sortOrder,
        })),
      },
    },
    include: PUBLICATION_REQUEST_INCLUDE,
  } satisfies Prisma.PublicationRequestCreateArgs;
}

export function buildMarkMosquePublicationPendingArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    data: {
      publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
    },
  } satisfies Prisma.MosqueUpdateArgs;
}

export function buildFindPublicationByIdArgs(id: string) {
  return {
    where: { id },
    include: PUBLICATION_REQUEST_INCLUDE,
  } satisfies Prisma.PublicationRequestFindUniqueArgs;
}

export function buildPaginatePublicationArgs(query: NormalizedPublicationQuery) {
  const where: Prisma.PublicationRequestWhereInput = {};

  if (query.submittedById) {
    where.submittedById = query.submittedById;
  }

  if (query.mosqueId) {
    where.mosqueId = query.mosqueId;
  }

  if (query.districtCode) {
    where.mosque = { is: { districtCode: query.districtCode } };
  }

  if (query.overdueOnly) {
    where.status = PublicationStatus.MENUNGGU_PERSETUJUAN;
    where.slaDueAt = { lt: new Date() };
  } else if (query.status) {
    where.status = query.status;
  }

  if (query.search) {
    where.OR = [
      { mosque: { name: { contains: query.search, mode: "insensitive" } } },
      { mosque: { ltmnuCode: { contains: query.search, mode: "insensitive" } } },
      { submittedBy: { name: { contains: query.search, mode: "insensitive" } } },
      { chronology: { contains: query.search, mode: "insensitive" } },
    ];
  }

  return {
    findManyArgs: {
      where,
      include: PUBLICATION_REQUEST_INCLUDE,
      orderBy: [{ submittedAt: "desc" as const }],
      skip: query.skip,
      take: query.limit,
    } satisfies Prisma.PublicationRequestFindManyArgs,
    countArgs: { where } satisfies Prisma.PublicationRequestCountArgs,
  };
}

export function buildReviewPublicationUpdateArgs(input: ReviewPublicationPersistenceInput) {
  return {
    where: { id: input.id },
    data: {
      status: input.decision,
      reviewedById: input.reviewedById,
      reviewedAt: input.reviewedAt,
      reviewNotes: input.reviewNotes,
    },
    include: PUBLICATION_REQUEST_INCLUDE,
  } satisfies Prisma.PublicationRequestUpdateArgs;
}

export function buildSyncMosquePublicationDecisionArgs(input: ReviewPublicationPersistenceInput) {
  return {
    where: { id: input.mosqueId },
    data: {
      publicationStatus: input.decision,
      publishedAt: input.decision === PublicationStatus.DISETUJUI ? input.reviewedAt : null,
    },
  } satisfies Prisma.MosqueUpdateArgs;
}

export function buildFindPublicationEvidenceByIdArgs(id: string) {
  return {
    where: { id },
  } satisfies Prisma.PublicationEvidenceFindUniqueArgs;
}
