import type {
  PublicDirectoryFilter,
  PublicDistrictRecapDTO,
  PublicStatusDistributionDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import type { RawPublicMosqueCandidate } from "@/modules/portal/domain/utils/portalSanitizers";

export interface PublicDashboardAggregateRow {
  readonly totalPublishedMosques: number;
  readonly totalPublishedMushollas: number;
  readonly totalVerifiedEntities: number;
  readonly totalDraftEntities: number;
  readonly totalActiveTakmirs: number;
  readonly totalInactiveTakmirs: number;
  readonly averageCompletionPercentage: number;
  readonly districtRecaps: readonly PublicDistrictRecapDTO[];
  readonly statusDistribution: readonly PublicStatusDistributionDTO[];
  readonly mapCandidates: readonly RawPublicMosqueCandidate[];
}

export interface PublicSubDistrictDTO {
  readonly code: string;
  readonly name: string;
  readonly districtCode: string;
}

export interface PublicDistrictWithSubDistrictsDTO {
  readonly code: string;
  readonly name: string;
  readonly subDistricts: readonly PublicSubDistrictDTO[];
}

export interface RegionQueryPort {
  listDistrictsWithSubDistricts(): Promise<readonly PublicDistrictWithSubDistrictsDTO[]>;
}

export interface PublicPortalRepositoryPort {
  getPublicDashboardAggregate(): Promise<PublicDashboardAggregateRow>;
  listPublicDirectoryCandidates(
    filter: PublicDirectoryFilter,
  ): Promise<readonly RawPublicMosqueCandidate[]>;
}
