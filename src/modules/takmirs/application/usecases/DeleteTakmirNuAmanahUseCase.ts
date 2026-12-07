import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { TakmirRepositoryPort } from "@/modules/takmirs/domain/interfaces/TakmirRepositoryPort";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class DeleteTakmirNuAmanahUseCase {
  constructor(
    private readonly takmirRepo: TakmirRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    amanahId: string,
    meta: RequestMetadata,
  ): Promise<Result<{ readonly deleted: true }, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const amanah = await this.takmirRepo.findNuAmanahById(amanahId);
    if (!amanah) {
      return err(new NotFoundError("Data amanah NU tidak ditemukan."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, amanah.mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    await this.takmirRepo.deleteNuAmanah(amanah.id);

    await this.auditLogger.log({
      action: "TAKMIR_NU_AMANAH_DELETED",
      entityType: "TakmirNuAmanah",
      entityId: amanah.id,
      userId: authCheck.value.userId,
      mosqueId: amanah.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return ok({ deleted: true });
  }
}
