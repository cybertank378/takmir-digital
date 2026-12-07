import { GetAdminDashboardStatsUseCase } from "@/modules/dashboard/application/usecases/GetAdminDashboardStatsUseCase";
import { DashboardController } from "@/modules/dashboard/infrastructure/http/DashboardController";
import { PrismaAdminDashboardRepository } from "@/modules/dashboard/infrastructure/repo/PrismaAdminDashboardRepository";

export function createDashboardController(): DashboardController {
  const repo = new PrismaAdminDashboardRepository();
  return new DashboardController(new GetAdminDashboardStatsUseCase(repo));
}
