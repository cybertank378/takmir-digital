import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { TakmirRepositoryPort } from "@/modules/takmirs/domain/interfaces/TakmirRepositoryPort";
import type { TakmirNuAmanahDTO } from "@/modules/takmirs/domain/types/TakmirTypes";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class ListTakmirNuAmanahUseCase {
  constructor(private readonly takmirRepo: TakmirRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    targetMosqueId?: string | null,
  ): Promise<Result<readonly TakmirNuAmanahDTO[], DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const mosqueId = targetMosqueId ?? authCheck.value.mosqueId;
    if (!mosqueId) {
      return err(new NotFoundError("Masjid tidak ditemukan untuk akun ini."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    const items = await this.takmirRepo.listNuAmanahsByMosque(mosqueId);
    return ok(items);
  }
}
