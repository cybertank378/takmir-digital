import type { GetAdminDashboardStatsUseCase } from "@/modules/dashboard/application/usecases/GetAdminDashboardStatsUseCase";
import type { AuthenticatedActor } from "@/security/Permissions";

export class DashboardService {
  constructor(private readonly getAdminDashboardStatsUseCase: GetAdminDashboardStatsUseCase) {}

  getAdminStats(actor: AuthenticatedActor | null) {
    return this.getAdminDashboardStatsUseCase.execute(actor);
  }
}
