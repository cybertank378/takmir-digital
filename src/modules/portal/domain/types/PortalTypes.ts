export type PublicWorshipPlaceType = "MASJID" | "MUSHOLLA";

export interface PublicDirectoryFilter {
  readonly search?: string;
  readonly districtCode?: string;
  readonly type?: PublicWorshipPlaceType;
}

export interface PublicMosqueDTO {
  readonly id: string;
  readonly ltmnuCode: string;
  readonly name: string;
  readonly popularName: string | null;
  readonly type: PublicWorshipPlaceType;
  readonly districtCode: string;
  readonly districtName: string;
  readonly subDistrictCode: string;
  readonly subDistrictName: string;
  readonly fullAddress: string;
  readonly typology: string | null;
  readonly capacity: number | null;
  readonly keNuanIdentity: string | null;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly completionPercentage: number;
  readonly verifiedAt: Date | null;
  readonly publishedAt: Date | null;
}

export interface PublicMapPointDTO {
  readonly id: string;
  readonly ltmnuCode: string;
  readonly name: string;
  readonly type: PublicWorshipPlaceType;
  readonly districtName: string;
  readonly subDistrictName: string;
  readonly fullAddress: string;
  readonly typology: string | null;
  readonly capacity: number | null;
  readonly latitude: number;
  readonly longitude: number;
}

export interface PublicDistrictRecapDTO {
  readonly districtCode: string;
  readonly districtName: string;
  readonly totalMosques: number;
  readonly verifiedMosques: number;
  readonly totalMushollas: number;
  readonly verifiedMushollas: number;
  readonly publishedCount: number;
  readonly averageCompletionPercentage: number;
}

export interface PublicStatusDistributionDTO {
  readonly status: string;
  readonly label: string;
  readonly count: number;
}

export interface PublicDashboardDTO {
  readonly summary: {
    readonly totalPublishedMosques: number;
    readonly totalPublishedMushollas: number;
    readonly totalVerifiedEntities: number;
    readonly totalDraftEntities: number;
    readonly totalActiveTakmirs: number;
    readonly totalInactiveTakmirs: number;
    readonly averageCompletionPercentage: number;
  };
  readonly districtRecaps: readonly PublicDistrictRecapDTO[];
  readonly statusDistribution: readonly PublicStatusDistributionDTO[];
  readonly mapPoints: readonly PublicMapPointDTO[];
}
