import { VerificationStatus } from "@/libs/enums";
import type {
  DashboardDistrictRow,
  DashboardLatestUserRow,
  DashboardMosqueRow,
} from "@/modules/dashboard/domain/builders/DashboardQueryBuilder";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";

export interface DashboardStatusGroupRow {
  readonly verificationStatus: string;
  readonly _count: { readonly _all: number };
}

export function toAdminDashboardMetrics(
  metrics: AdminDashboardStatsDTO["metrics"],
): AdminDashboardStatsDTO["metrics"] {
  return {
    totalMosques: metrics.totalMosques,
    pendingApprovalCount: metrics.pendingApprovalCount,
    verifiedCount: metrics.verifiedCount,
    notFilledCount: metrics.notFilledCount,
  };
}

export function toAdminDashboardStatsDTO(stats: AdminDashboardStatsDTO): AdminDashboardStatsDTO {
  return {
    metrics: toAdminDashboardMetrics(stats.metrics),
    districtRecap: stats.districtRecap,
    statusBreakdown: stats.statusBreakdown,
    latestRegistrations: stats.latestRegistrations,
  };
}

export function mapDashboardQueryRowsToStatsDTO(params: {
  readonly districts: readonly DashboardDistrictRow[];
  readonly mosques: readonly DashboardMosqueRow[];
  readonly statusGrouped: readonly DashboardStatusGroupRow[];
  readonly latestUsers: readonly DashboardLatestUserRow[];
}): AdminDashboardStatsDTO {
  const { districts, mosques, statusGrouped, latestUsers } = params;
  const districtMap = new Map<string, { total: number; verified: number; pending: number }>();
  for (const d of districts) {
    districtMap.set(d.code, { total: 0, verified: 0, pending: 0 });
  }

  let pendingApprovalCount = 0;
  let verifiedCount = 0;
  let notFilledCount = 0;

  for (const m of mosques) {
    const bucket = districtMap.get(m.districtCode);
    if (bucket) {
      bucket.total += 1;
      if (m.verificationStatus === VerificationStatus.TERVERIFIKASI) {
        bucket.verified += 1;
      }
      if (
        m.verificationStatus === VerificationStatus.DIAJUKAN ||
        m.verificationStatus === VerificationStatus.DALAM_PEMERIKSAAN ||
        m.verificationStatus === VerificationStatus.DIREKOMENDASIKAN
      ) {
        bucket.pending += 1;
      }
    }

    if (m.verificationStatus === VerificationStatus.TERVERIFIKASI) verifiedCount += 1;
    else if (m.verificationStatus === VerificationStatus.BELUM_MENGISI) notFilledCount += 1;
    else if (
      m.verificationStatus === VerificationStatus.DIAJUKAN ||
      m.verificationStatus === VerificationStatus.DALAM_PEMERIKSAAN ||
      m.verificationStatus === VerificationStatus.DIREKOMENDASIKAN
    ) {
      pendingApprovalCount += 1;
    }
  }

  return toAdminDashboardStatsDTO({
    metrics: {
      totalMosques: mosques.length,
      pendingApprovalCount,
      verifiedCount,
      notFilledCount,
    },
    districtRecap: districts.map((d) => {
      const counts = districtMap.get(d.code) ?? {
        total: 0,
        verified: 0,
        pending: 0,
      };
      return {
        districtCode: d.code,
        districtName: d.name,
        totalMosques: counts.total,
        verifiedCount: counts.verified,
        pendingCount: counts.pending,
      };
    }),
    statusBreakdown: statusGrouped.map((row) => ({
      status: row.verificationStatus,
      count: row._count._all,
    })),
    latestRegistrations: latestUsers.map((u) => ({
      userId: u.id,
      name: u.name,
      mosqueName: u.mosque?.name ?? null,
      districtName: u.mosque?.district.name ?? null,
      status: u.status,
      createdAt: u.createdAt,
    })),
  });
}
