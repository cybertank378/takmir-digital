import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { AdminDashboardRepositoryPort } from "@/modules/dashboard/domain/interfaces/AdminDashboardRepositoryPort";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import {
  type AuthenticatedActor,
  assertRole,
  resolveAdminDistrictScope,
} from "@/security/Permissions";

export class GetAdminDashboardStatsUseCase {
  constructor(private readonly repo: AdminDashboardRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
  ): Promise<Result<AdminDashboardStatsDTO, DomainError>> {
    const roleCheck = assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const scopeCheck = resolveAdminDistrictScope(roleCheck.value, "melihat statistik dashboard");
    if (!scopeCheck.ok) return err(scopeCheck.error);

    const stats = await this.repo.getAdminStats(scopeCheck.value);
    return ok(stats);
  }
}
