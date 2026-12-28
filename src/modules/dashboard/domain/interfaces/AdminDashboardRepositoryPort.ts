import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";

export interface AdminDashboardRepositoryPort {
  getAdminStats(districtCode?: string): Promise<AdminDashboardStatsDTO>;
}
