import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { MosqueRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import type { MosqueProfileDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertDistrictScope,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class GetMosqueProfileUseCase {
  constructor(private readonly mosqueRepo: MosqueRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    targetMosqueId?: string | null,
  ): Promise<Result<MosqueProfileDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const mosqueId = targetMosqueId ?? authCheck.value.mosqueId;
    if (!mosqueId) {
      return err(new NotFoundError("Masjid tidak ditemukan untuk akun ini."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, mosqueId);
    if (!ownershipCheck.ok) {
      return err(ownershipCheck.error);
    }

    const mosque = await this.mosqueRepo.findById(mosqueId);
    if (!mosque) {
      return err(new NotFoundError("Data profil masjid tidak ditemukan."));
    }

    const profile = mosque.toProfileDTO();
    const districtCheck = assertDistrictScope(
      authCheck.value,
      profile.districtCode,
      "melihat profil masjid",
    );
    if (!districtCheck.ok) {
      return err(districtCheck.error);
    }

    return ok(profile);
  }
}
