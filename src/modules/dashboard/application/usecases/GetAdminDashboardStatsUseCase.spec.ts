import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/core/errors/DomainError";
import { GetAdminDashboardStatsUseCase } from "@/modules/dashboard/application/usecases/GetAdminDashboardStatsUseCase";
import type { AdminDashboardRepositoryPort } from "@/modules/dashboard/domain/interfaces/AdminDashboardRepositoryPort";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("GetAdminDashboardStatsUseCase", () => {
  const mockRepo: AdminDashboardRepositoryPort = {
    async getAdminStats() {
      return {
        metrics: {
          totalMosques: 10,
          pendingApprovalCount: 3,
          verifiedCount: 5,
          notFilledCount: 2,
        },
        districtRecap: [
          {
            districtCode: "367101",
            districtName: "Tangerang",
            totalMosques: 10,
            verifiedCount: 5,
            pendingCount: 3,
          },
        ],
        statusBreakdown: [{ status: "TERVERIFIKASI", count: 5 }],
        latestRegistrations: [],
      };
    },
  };

  it("rejects PENGURUS_MASJID and returns stats for ADMIN_LTMNU / SUPER_ADMIN", async () => {
    const useCase = new GetAdminDashboardStatsUseCase(mockRepo);
    const pengurus: AuthenticatedActor = {
      userId: "u-1",
      role: "PENGURUS_MASJID",
      mosqueId: "m-1",
      sessionVersion: 1,
      name: "Pengurus",
      email: "p@masjid.or.id",
    };
    const admin: AuthenticatedActor = {
      userId: "u-2",
      role: "ADMIN_LTMNU",
      mosqueId: null,
      districtCode: "367106",
      sessionVersion: 1,
      name: "Admin",
      email: "a@ltmnu.or.id",
    };

    const denied = await useCase.execute(pengurus);
    const allowed = await useCase.execute(admin);

    expect(denied.ok).toBe(false);
    if (!denied.ok) expect(denied.error).toBeInstanceOf(ForbiddenError);
    expect(allowed.ok).toBe(true);
    if (allowed.ok) expect(allowed.value.metrics.totalMosques).toBe(10);
  });
});
