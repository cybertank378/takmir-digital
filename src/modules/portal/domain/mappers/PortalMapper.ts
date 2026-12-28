import { PublicationStatus, VerificationStatus, WorshipPlaceType } from "@/libs/enums";
import type {
  PortalDistrictRow,
  PortalMosqueStatsRow,
  PublicMosqueCandidateRow,
} from "@/modules/portal/domain/builders/PortalQueryBuilder";
import type { PublicDashboardAggregateRow } from "@/modules/portal/domain/interfaces/PublicPortalRepositoryPort";
import type {
  PublicDistrictRecapDTO,
  PublicMosqueDTO,
  PublicStatusDistributionDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import {
  type RawPublicMosqueCandidate,
  toPublicMosqueDTO,
} from "@/modules/portal/domain/utils/portalSanitizers";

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

export function mapCandidateToPublicMosqueDTO(raw: RawPublicMosqueCandidate): PublicMosqueDTO {
  return toPublicMosqueDTO(raw);
}

export function mapPortalMosqueRowToCandidate(
  row: PublicMosqueCandidateRow,
): RawPublicMosqueCandidate {
  return {
    id: row.id,
    ltmnuCode: row.ltmnuCode ?? "",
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

export function mapPortalAggregateRows(params: {
  readonly districts: readonly PortalDistrictRow[];
  readonly mosqueStatsRows: readonly PortalMosqueStatsRow[];
  readonly activeTakmirs: number;
  readonly inactiveTakmirs: number;
  readonly publishedMosques: readonly PublicMosqueCandidateRow[];
}): PublicDashboardAggregateRow {
  const { districts, mosqueStatsRows, activeTakmirs, inactiveTakmirs, publishedMosques } = params;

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

  const statusDistribution: PublicStatusDistributionDTO[] = Array.from(statusCounts.entries()).map(
    ([status, count]) => ({
      status,
      label: STATUS_LABELS[status] ?? status,
      count,
    }),
  );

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
    mapCandidates: publishedMosques.map(mapPortalMosqueRowToCandidate),
  };
}
