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
  async getAdminStats(districtCode?: string): Promise<AdminDashboardStatsDTO> {
    const [districts, mosques, statusGrouped, latestUsers] = await Promise.all([
      prisma.district.findMany(buildDashboardDistrictsArgs(districtCode)),
      prisma.mosque.findMany(buildDashboardMosquesArgs(districtCode)),
      prisma.mosque.groupBy(buildDashboardStatusGroupArgs(districtCode)),
      prisma.user.findMany(buildDashboardLatestUsersArgs(districtCode)),
    ]);

    return mapDashboardQueryRowsToStatsDTO({
      districts,
      mosques,
      statusGrouped,
      latestUsers,
    });
  }
}
