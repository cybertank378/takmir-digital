import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { BrandingRequestRepositoryPort } from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import type { BrandingRequestDTO } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class ListBrandingRequestsUseCase {
  constructor(private readonly repo: BrandingRequestRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    targetMosqueId?: string | null,
  ): Promise<Result<readonly BrandingRequestDTO[], DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    if (
      !targetMosqueId &&
      (authCheck.value.role === UserRole.ADMIN_LTMNU ||
        authCheck.value.role === UserRole.SUPER_ADMIN)
    ) {
      const all = await this.repo.listAll();
      return ok(all);
    }

    const mosqueId = targetMosqueId ?? authCheck.value.mosqueId;
    if (!mosqueId) {
      return err(new NotFoundError("Masjid tidak ditemukan untuk akun ini."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    const items = await this.repo.listByMosque(mosqueId);
    return ok(items);
  }
}
