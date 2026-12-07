import type { NextResponse } from "next/server";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import type { GetAdminDashboardStatsUseCase } from "@/modules/dashboard/application/usecases/GetAdminDashboardStatsUseCase";
import type { AuthenticatedActor } from "@/security/Permissions";

export class DashboardController {
  constructor(private readonly getAdminDashboardStatsUseCase: GetAdminDashboardStatsUseCase) {}

  async getAdminStats(actor: AuthenticatedActor | null): Promise<NextResponse> {
    const result = await this.getAdminDashboardStatsUseCase.execute(actor);
    return resultToHttpResponse(result, 200);
  }
}
