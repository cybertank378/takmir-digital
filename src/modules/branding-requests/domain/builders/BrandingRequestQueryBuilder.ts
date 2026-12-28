import { BrandingRequestStatus, type PublicationStatus } from "@/libs/enums";
import type { Prisma } from "@/libs/prisma";
import type { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type { CreateBrandingRequestInput } from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import type {
  DomainBrandingRequestStatus,
  DomainBrandingRequestType,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";

export interface BrandingRequestQueryFilter {
  readonly mosqueId?: string;
  readonly districtCode?: string;
  readonly status?: DomainBrandingRequestStatus;
}

export function buildBrandingRequestQuery(
  filter: BrandingRequestQueryFilter = {},
): BrandingRequestQueryFilter {
  return {
    mosqueId: filter.mosqueId?.trim() || undefined,
    districtCode: filter.districtCode?.trim() || undefined,
    status: filter.status,
  };
}

export const BRANDING_REQUEST_MOSQUE_SELECT = {
  select: {
    name: true,
    ltmnuCode: true,
    districtCode: true,
  },
} as const;

export const BRANDING_REQUEST_INCLUDE = {
  mosque: BRANDING_REQUEST_MOSQUE_SELECT,
} as const satisfies Prisma.BrandingRequestInclude;

export type BrandingRequestRow = Prisma.BrandingRequestGetPayload<{
  include: typeof BRANDING_REQUEST_INCLUDE;
}>;

export function buildFindMosqueBrandingEligibilityArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    select: {
      id: true,
      name: true,
      ltmnuCode: true,
      districtCode: true,
      verificationStatus: true,
      publicationStatus: true,
    },
  } satisfies Prisma.MosqueFindUniqueArgs;
}

export function buildFindActiveBrandingRequestArgs(
  mosqueId: string,
  type: DomainBrandingRequestType,
) {
  return {
    where: {
      mosqueId,
      type,
      status: { in: [BrandingRequestStatus.DIAJUKAN, BrandingRequestStatus.DIPROSES] },
    },
    include: BRANDING_REQUEST_INCLUDE,
  } satisfies Prisma.BrandingRequestFindFirstArgs;
}

export function buildCountOtherActiveBrandingRequestsArgs(
  mosqueId: string,
  excludeRequestId: string,
) {
  return {
    where: {
      mosqueId,
      id: { not: excludeRequestId },
      status: { in: [BrandingRequestStatus.DIAJUKAN, BrandingRequestStatus.DIPROSES] },
    },
  } satisfies Prisma.BrandingRequestCountArgs;
}

export function buildFindBrandingRequestByIdArgs(requestId: string) {
  return {
    where: { id: requestId },
    include: BRANDING_REQUEST_INCLUDE,
  } satisfies Prisma.BrandingRequestFindUniqueArgs;
}

export function buildListBrandingRequestsByMosqueArgs(mosqueId: string) {
  return {
    where: { mosqueId },
    include: BRANDING_REQUEST_INCLUDE,
    orderBy: { createdAt: "desc" as const },
  } satisfies Prisma.BrandingRequestFindManyArgs;
}

export function buildListAllBrandingRequestsArgs(districtCode?: string) {
  return {
    ...(districtCode ? { where: { mosque: { is: { districtCode } } } } : {}),
    include: BRANDING_REQUEST_INCLUDE,
    orderBy: { createdAt: "desc" as const },
  } satisfies Prisma.BrandingRequestFindManyArgs;
}

export function buildCreateBrandingRequestArgs(input: CreateBrandingRequestInput) {
  return {
    data: {
      mosqueId: input.mosqueId,
      requestedById: input.requestedById,
      type: input.type,
      status: BrandingRequestStatus.DIAJUKAN,
    },
    include: BRANDING_REQUEST_INCLUDE,
  } satisfies Prisma.BrandingRequestCreateArgs;
}

export function buildUpdateBrandingRequestArgs(entity: BrandingRequestEntity) {
  const dto = entity.toDTO();
  return {
    where: { id: dto.id },
    data: {
      status: dto.status,
      adminNotes: dto.adminNotes,
      processedAt: dto.processedAt,
    },
    include: BRANDING_REQUEST_INCLUDE,
  } satisfies Prisma.BrandingRequestUpdateArgs;
}

export function buildFindMosqueLtmnuCodeArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    select: { ltmnuCode: true },
  } satisfies Prisma.MosqueFindUniqueArgs;
}

export function buildUpdateMosqueBrandingSyncArgs(
  mosqueId: string,
  data: {
    publicationStatus?: PublicationStatus;
    publishedAt?: Date;
    ltmnuCode?: string;
  },
) {
  return {
    where: { id: mosqueId },
    data,
  } satisfies Prisma.MosqueUpdateArgs;
}
