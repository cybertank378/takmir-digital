import { describe, expect, it, vi } from "vitest";
import { DashboardService } from "@/modules/dashboard/application/services/DashboardService";
import { buildDashboardQuery } from "@/modules/dashboard/domain/builders/DashboardQueryBuilder";
import { toAdminDashboardStatsDTO } from "@/modules/dashboard/domain/mappers/DashboardMapper";
import { authorizeAdminDashboard } from "@/modules/dashboard/domain/policies/DashboardAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Dashboard DDD Layers", () => {
  it("normalizes query filters, checks admin role policy, maps stats, and delegates service", async () => {
    expect(buildDashboardQuery()).toEqual({ districtCode: undefined });
    expect(buildDashboardQuery({ districtCode: " 367101 " })).toEqual({
      districtCode: "367101",
    });

    const admin: AuthenticatedActor = {
      userId: "u-1",
      role: "ADMIN_LTMNU",
      mosqueId: null,
      sessionVersion: 1,
      name: "Admin",
      email: "a@ltmnu.or.id",
    };
    expect(authorizeAdminDashboard(admin).ok).toBe(true);
    expect(authorizeAdminDashboard(null).ok).toBe(false);

    const mapped = toAdminDashboardStatsDTO({
      metrics: {
        totalMosques: 10,
        pendingApprovalCount: 2,
        verifiedCount: 5,
        notFilledCount: 3,
      },
      districtRecap: [],
      statusBreakdown: [],
      latestRegistrations: [],
    });
    expect(mapped.metrics.totalMosques).toBe(10);

    const uc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const service = new DashboardService(uc as never);
    await service.getAdminStats(admin);
    expect(uc.execute).toHaveBeenCalledWith(admin);
  });
});
