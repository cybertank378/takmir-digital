import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";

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
