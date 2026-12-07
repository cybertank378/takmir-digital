import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { MosqueRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import type { PengurusDashboardDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { type AuthenticatedActor, assertAuthenticated } from "@/security/Permissions";

export class GetPengurusDashboardUseCase {
  constructor(private readonly mosqueRepo: MosqueRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    targetMosqueId?: string | null,
  ): Promise<Result<PengurusDashboardDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const mosqueId = targetMosqueId ?? authCheck.value.mosqueId;
    if (!mosqueId) {
      return err(new NotFoundError("Akun Anda belum terhubung dengan data masjid."));
    }

    if (
      authCheck.value.role === UserRole.PENGURUS_MASJID &&
      authCheck.value.mosqueId !== mosqueId
    ) {
      return err(new ForbiddenError("Anda tidak berhak mengakses dashboard masjid lain."));
    }

    const summary = await this.mosqueRepo.getDashboardSummary(mosqueId);
    if (!summary) {
      return err(new NotFoundError("Data masjid tidak ditemukan."));
    }

    return ok(summary);
  }
}
