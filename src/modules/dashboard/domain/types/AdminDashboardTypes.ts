export interface DistrictRecapDTO {
  readonly districtCode: string;
  readonly districtName: string;
  readonly totalMosques: number;
  readonly verifiedCount: number;
  readonly pendingCount: number;
}

export interface VerificationStatusBreakdownDTO {
  readonly status: string;
  readonly count: number;
}

export interface LatestRegistrationDTO {
  readonly userId: string;
  readonly name: string;
  readonly mosqueName: string | null;
  readonly districtName: string | null;
  readonly status: string;
  readonly createdAt: Date;
}

export interface AdminDashboardStatsDTO {
  readonly metrics: {
    readonly totalMosques: number;
    readonly pendingApprovalCount: number;
    readonly verifiedCount: number;
    readonly notFilledCount: number;
  };
  readonly districtRecap: readonly DistrictRecapDTO[];
  readonly statusBreakdown: readonly VerificationStatusBreakdownDTO[];
  readonly latestRegistrations: readonly LatestRegistrationDTO[];
}
