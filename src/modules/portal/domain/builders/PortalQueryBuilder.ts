import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import type { Prisma } from "@/libs/prisma";
import type { PublicDirectoryFilter } from "@/modules/portal/domain/types/PortalTypes";

export function buildPortalDirectoryQuery(
  filter: PublicDirectoryFilter = {},
): PublicDirectoryFilter {
  return {
    search: filter.search?.trim() || undefined,
    districtCode: filter.districtCode?.trim() || undefined,
    type: filter.type,
  };
}

export function buildPublicMosqueProfileQuery(ltmnuCode: string): string {
  return ltmnuCode.trim();
}

export const PUBLIC_MOSQUE_SELECT = {
  id: true,
  ltmnuCode: true,
  name: true,
  popularName: true,
  type: true,
  districtCode: true,
  subDistrictCode: true,
  fullAddress: true,
  typology: true,
  capacity: true,
  keNuanIdentity: true,
  latitude: true,
  longitude: true,
  completionPercentage: true,
  verifiedAt: true,
  publishedAt: true,
  verificationStatus: true,
  publicationStatus: true,
  district: { select: { name: true } },
  subDistrict: { select: { name: true } },
} as const satisfies Prisma.MosqueSelect;

export type PublicMosqueCandidateRow = Prisma.MosqueGetPayload<{
  select: typeof PUBLIC_MOSQUE_SELECT;
}>;

export const PORTAL_DISTRICT_SELECT = {
  code: true,
  name: true,
} as const satisfies Prisma.DistrictSelect;

export type PortalDistrictRow = Prisma.DistrictGetPayload<{
  select: typeof PORTAL_DISTRICT_SELECT;
}>;

export const PORTAL_MOSQUE_STATS_SELECT = {
  districtCode: true,
  type: true,
  verificationStatus: true,
  publicationStatus: true,
  completionPercentage: true,
} as const satisfies Prisma.MosqueSelect;

export type PortalMosqueStatsRow = Prisma.MosqueGetPayload<{
  select: typeof PORTAL_MOSQUE_STATS_SELECT;
}>;

export function buildPortalDistrictsArgs() {
  return {
    select: PORTAL_DISTRICT_SELECT,
    orderBy: { name: "asc" as const },
  } satisfies Prisma.DistrictFindManyArgs;
}

export function buildPortalMosqueStatsArgs() {
  return {
    select: PORTAL_MOSQUE_STATS_SELECT,
  } satisfies Prisma.MosqueFindManyArgs;
}

export function buildPortalTakmirPositionCountArgs(isActive: boolean) {
  return {
    where: { isActive, takmir: { deletedAt: null } },
  } satisfies Prisma.TakmirPositionCountArgs;
}

export function buildPortalPublishedMosquesArgs() {
  return {
    where: {
      verificationStatus: VerificationStatus.TERVERIFIKASI,
      publicationStatus: PublicationStatus.DISETUJUI,
    },
    select: PUBLIC_MOSQUE_SELECT,
    orderBy: { name: "asc" as const },
  } satisfies Prisma.MosqueFindManyArgs;
}

export function buildPortalDirectoryCandidatesArgs(filter: PublicDirectoryFilter) {
  const search = filter.search?.trim();

  return {
    where: {
      verificationStatus: VerificationStatus.TERVERIFIKASI,
      publicationStatus: PublicationStatus.DISETUJUI,
      districtCode: filter.districtCode || undefined,
      type: filter.type || undefined,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { ltmnuCode: { contains: search, mode: "insensitive" } },
              { fullAddress: { contains: search, mode: "insensitive" } },
              {
                subDistrict: {
                  name: { contains: search, mode: "insensitive" },
                },
              },
            ],
          }
        : {}),
    },
    select: PUBLIC_MOSQUE_SELECT,
    orderBy: [{ district: { name: "asc" as const } }, { name: "asc" as const }],
  } satisfies Prisma.MosqueFindManyArgs;
}

export function buildDistrictsWithSubDistrictsArgs() {
  return {
    select: {
      code: true,
      name: true,
      subDistricts: {
        select: {
          code: true,
          name: true,
          districtCode: true,
        },
        orderBy: { name: "asc" as const },
      },
    },
    orderBy: { name: "asc" as const },
  } satisfies Prisma.DistrictFindManyArgs;
}

export function buildActiveReferenceItemsArgs(types?: readonly string[]) {
  return {
    where: {
      isActive: true,
      ...(types && types.length > 0 ? { type: { in: [...types] } } : {}),
    },
    select: { type: true, label: true },
    orderBy: { sortOrder: "asc" as const },
  } satisfies Prisma.ReferenceItemFindManyArgs;
}
