import type { PrismaClient } from "@prisma/client";
import { UserRole, VerificationStatus } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import type { AdminDashboardRepositoryPort } from "@/modules/dashboard/domain/interfaces/AdminDashboardRepositoryPort";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";

export class PrismaAdminDashboardRepository implements AdminDashboardRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) {}

  async getAdminStats(): Promise<AdminDashboardStatsDTO> {
    const [districts, mosques, statusGrouped, latestUsers] = await Promise.all([
      this.db.district.findMany({
        select: { code: true, name: true },
        orderBy: { name: "asc" },
      }),
      this.db.mosque.findMany({
        select: { districtCode: true, verificationStatus: true },
      }),
      this.db.mosque.groupBy({
        by: ["verificationStatus"],
        _count: { _all: true },
      }),
      this.db.user.findMany({
        where: { role: UserRole.PENGURUS_MASJID },
        select: {
          id: true,
          name: true,
          status: true,
          createdAt: true,
          mosque: {
            select: {
              name: true,
              district: { select: { name: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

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

    return {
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
    };
  }
}
