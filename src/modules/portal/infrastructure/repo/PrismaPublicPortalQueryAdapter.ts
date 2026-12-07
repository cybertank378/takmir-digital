import type { PrismaClient } from "@prisma/client";
import { PublicationStatus, VerificationStatus, WorshipPlaceType } from "@/libs/enums";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  PublicDashboardAggregateRow,
  PublicDistrictWithSubDistrictsDTO,
  PublicPortalRepositoryPort,
  RegionQueryPort,
} from "@/modules/portal/domain/interfaces/PublicPortalRepositoryPort";
import type {
  PublicDirectoryFilter,
  PublicDistrictRecapDTO,
  PublicStatusDistributionDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import type { RawPublicMosqueCandidate } from "@/modules/portal/domain/utils/portalSanitizers";

const PUBLIC_MOSQUE_SELECT = {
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
} as const;

const STATUS_LABELS: Record<string, string> = {
  [VerificationStatus.TERVERIFIKASI]: "Terverifikasi",
  [VerificationStatus.DIREKOMENDASIKAN]: "Direkomendasikan",
  [VerificationStatus.DALAM_PEMERIKSAAN]: "Dalam Pemeriksaan",
  [VerificationStatus.DIAJUKAN]: "Diajukan",
  [VerificationStatus.PERLU_REVISI]: "Perlu Revisi",
  [VerificationStatus.DRAFT]: "Draft",
  [VerificationStatus.BELUM_MENGISI]: "Belum Mengisi",
  [VerificationStatus.DITOLAK]: "Ditolak",
  [VerificationStatus.NONAKTIF]: "Nonaktif",
};

export class PrismaPublicPortalQueryAdapter implements PublicPortalRepositoryPort, RegionQueryPort {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  async getPublicDashboardAggregate(): Promise<PublicDashboardAggregateRow> {
    const [districts, mosqueStatsRows, activeTakmirs, inactiveTakmirs, publishedMosques] =
      await Promise.all([
        this.prisma.district.findMany({
          select: { code: true, name: true },
          orderBy: { name: "asc" },
        }),
        this.prisma.mosque.findMany({
          select: {
            districtCode: true,
            type: true,
            verificationStatus: true,
            publicationStatus: true,
            completionPercentage: true,
          },
        }),
        this.prisma.takmirPosition.count({
          where: { isActive: true, takmir: { deletedAt: null } },
        }),
        this.prisma.takmirPosition.count({
          where: { isActive: false, takmir: { deletedAt: null } },
        }),
        this.prisma.mosque.findMany({
          where: {
            verificationStatus: VerificationStatus.TERVERIFIKASI,
            publicationStatus: PublicationStatus.DISETUJUI,
          },
          select: PUBLIC_MOSQUE_SELECT,
          orderBy: { name: "asc" },
        }),
      ]);

    let totalPublishedMosques = 0;
    let totalPublishedMushollas = 0;
    let totalVerifiedEntities = 0;
    let totalDraftEntities = 0;
    let completionSum = 0;

    const statusCounts = new Map<string, number>();
    const districtAccumulator = new Map<
      string,
      {
        totalMosques: number;
        verifiedMosques: number;
        totalMushollas: number;
        verifiedMushollas: number;
        publishedCount: number;
        completionSum: number;
        totalCount: number;
      }
    >();

    for (const d of districts) {
      districtAccumulator.set(d.code, {
        totalMosques: 0,
        verifiedMosques: 0,
        totalMushollas: 0,
        verifiedMushollas: 0,
        publishedCount: 0,
        completionSum: 0,
        totalCount: 0,
      });
    }

    for (const row of mosqueStatsRows) {
      completionSum += row.completionPercentage;
      statusCounts.set(row.verificationStatus, (statusCounts.get(row.verificationStatus) ?? 0) + 1);

      const isVerified = row.verificationStatus === VerificationStatus.TERVERIFIKASI;
      const isPublished = isVerified && row.publicationStatus === PublicationStatus.DISETUJUI;

      if (isVerified) totalVerifiedEntities += 1;
      if (
        row.verificationStatus === VerificationStatus.DRAFT ||
        row.verificationStatus === VerificationStatus.BELUM_MENGISI
      ) {
        totalDraftEntities += 1;
      }
      if (isPublished && row.type === WorshipPlaceType.MASJID) totalPublishedMosques += 1;
      if (isPublished && row.type === WorshipPlaceType.MUSHOLLA) totalPublishedMushollas += 1;

      const bucket = districtAccumulator.get(row.districtCode);
      if (bucket) {
        bucket.totalCount += 1;
        bucket.completionSum += row.completionPercentage;
        if (row.type === WorshipPlaceType.MASJID) {
          bucket.totalMosques += 1;
          if (isVerified) bucket.verifiedMosques += 1;
        } else {
          bucket.totalMushollas += 1;
          if (isVerified) bucket.verifiedMushollas += 1;
        }
        if (isPublished) bucket.publishedCount += 1;
      }
    }

    const districtRecaps: PublicDistrictRecapDTO[] = districts.map((d) => {
      const b = districtAccumulator.get(d.code);
      const count = b?.totalCount ?? 0;
      return {
        districtCode: d.code,
        districtName: d.name,
        totalMosques: b?.totalMosques ?? 0,
        verifiedMosques: b?.verifiedMosques ?? 0,
        totalMushollas: b?.totalMushollas ?? 0,
        verifiedMushollas: b?.verifiedMushollas ?? 0,
        publishedCount: b?.publishedCount ?? 0,
        averageCompletionPercentage: count > 0 ? Math.round((b?.completionSum ?? 0) / count) : 0,
      };
    });

    const statusDistribution: PublicStatusDistributionDTO[] = Array.from(
      statusCounts.entries(),
    ).map(([status, count]) => ({
      status,
      label: STATUS_LABELS[status] ?? status,
      count,
    }));

    const averageCompletionPercentage =
      mosqueStatsRows.length > 0 ? Math.round(completionSum / mosqueStatsRows.length) : 0;

    return {
      totalPublishedMosques,
      totalPublishedMushollas,
      totalVerifiedEntities,
      totalDraftEntities,
      totalActiveTakmirs: activeTakmirs,
      totalInactiveTakmirs: inactiveTakmirs,
      averageCompletionPercentage,
      districtRecaps,
      statusDistribution,
      mapCandidates: publishedMosques.map((m) => this.mapRowToCandidate(m)),
    };
  }

  async listPublicDirectoryCandidates(
    filter: PublicDirectoryFilter,
  ): Promise<readonly RawPublicMosqueCandidate[]> {
    const search = filter.search?.trim();

    const rows = await this.prisma.mosque.findMany({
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
      orderBy: [{ district: { name: "asc" } }, { name: "asc" }],
    });

    return rows.map((row) => this.mapRowToCandidate(row));
  }

  async listDistrictsWithSubDistricts(): Promise<readonly PublicDistrictWithSubDistrictsDTO[]> {
    return this.prisma.district.findMany({
      select: {
        code: true,
        name: true,
        subDistricts: {
          select: {
            code: true,
            name: true,
            districtCode: true,
          },
          orderBy: { name: "asc" },
        },
      },
      orderBy: { name: "asc" },
    });
  }

  async listActiveReferenceItems(
    types?: readonly string[],
  ): Promise<readonly { readonly type: string; readonly label: string }[]> {
    return this.prisma.referenceItem.findMany({
      where: {
        isActive: true,
        ...(types && types.length > 0 ? { type: { in: [...types] } } : {}),
      },
      select: { type: true, label: true },
      orderBy: { sortOrder: "asc" },
    });
  }

  private mapRowToCandidate(row: {
    id: string;
    ltmnuCode: string;
    name: string;
    popularName: string | null;
    type: WorshipPlaceType;
    districtCode: string;
    subDistrictCode: string;
    fullAddress: string;
    typology: string | null;
    capacity: number | null;
    keNuanIdentity: string | null;
    latitude: number | null;
    longitude: number | null;
    completionPercentage: number;
    verifiedAt: Date | null;
    publishedAt: Date | null;
    verificationStatus: string;
    publicationStatus: string;
    district: { name: string };
    subDistrict: { name: string };
  }): RawPublicMosqueCandidate {
    return {
      id: row.id,
      ltmnuCode: row.ltmnuCode,
      name: row.name,
      popularName: row.popularName,
      type: row.type,
      districtCode: row.districtCode,
      districtName: row.district.name,
      subDistrictCode: row.subDistrictCode,
      subDistrictName: row.subDistrict.name,
      fullAddress: row.fullAddress,
      typology: row.typology,
      capacity: row.capacity,
      keNuanIdentity: row.keNuanIdentity,
      latitude: row.latitude,
      longitude: row.longitude,
      completionPercentage: row.completionPercentage,
      verifiedAt: row.verifiedAt,
      publishedAt: row.publishedAt,
      verificationStatus: row.verificationStatus,
      publicationStatus: row.publicationStatus,
    };
  }
}
