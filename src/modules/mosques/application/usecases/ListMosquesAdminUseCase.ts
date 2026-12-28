import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type {
  AdminMosqueListFilters,
  AdminMosqueSummaryDTO,
  MosqueVerificationRepositoryPort,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
  type AuthenticatedActor,
  assertRole,
  resolveAdminDistrictScope,
} from "@/security/Permissions";

export class ListMosquesAdminUseCase {
  constructor(private readonly repo: MosqueVerificationRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    filters: AdminMosqueListFilters,
  ): Promise<Result<readonly AdminMosqueSummaryDTO[], DomainError>> {
    const roleCheck = assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const scopeCheck = resolveAdminDistrictScope(roleCheck.value, "melihat daftar masjid");
    if (!scopeCheck.ok) return err(scopeCheck.error);

    const scopedFilters: AdminMosqueListFilters = scopeCheck.value
      ? { ...filters, districtCode: scopeCheck.value }
      : filters;

    const list = await this.repo.listMosquesAdmin(scopedFilters);
    return ok(list);
  }
}
