import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type {
  AdminMosqueListFilters,
  AdminMosqueSummaryDTO,
  MosqueVerificationRepositoryPort,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

export class ListMosquesAdminUseCase {
  constructor(private readonly repo: MosqueVerificationRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    filters: AdminMosqueListFilters,
  ): Promise<Result<readonly AdminMosqueSummaryDTO[], DomainError>> {
    const roleCheck = assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const list = await this.repo.listMosquesAdmin(filters);
    return ok(list);
  }
}
