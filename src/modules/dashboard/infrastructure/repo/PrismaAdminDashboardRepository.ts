import { prisma } from "@/libs/prisma";
import {
  buildDashboardDistrictsArgs,
  buildDashboardLatestUsersArgs,
  buildDashboardMosquesArgs,
  buildDashboardStatusGroupArgs,
} from "@/modules/dashboard/domain/builders/DashboardQueryBuilder";
import type { AdminDashboardRepositoryPort } from "@/modules/dashboard/domain/interfaces/AdminDashboardRepositoryPort";
import { mapDashboardQueryRowsToStatsDTO } from "@/modules/dashboard/domain/mappers/DashboardMapper";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";

export class PrismaAdminDashboardRepository implements AdminDashboardRepositoryPort {
  async getAdminStats(): Promise<AdminDashboardStatsDTO> {
    const [districts, mosques, statusGrouped, latestUsers] = await Promise.all([
      prisma.district.findMany(buildDashboardDistrictsArgs()),
      prisma.mosque.findMany(buildDashboardMosquesArgs()),
      prisma.mosque.groupBy(buildDashboardStatusGroupArgs()),
      prisma.user.findMany(buildDashboardLatestUsersArgs()),
    ]);

    return mapDashboardQueryRowsToStatsDTO({
      districts,
      mosques,
      statusGrouped,
      latestUsers,
    });
  }
}
