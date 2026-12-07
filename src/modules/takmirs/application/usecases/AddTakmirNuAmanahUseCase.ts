import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import { validateTakmirNuAmanahInput } from "@/modules/takmirs/domain/entities/TakmirNuAmanahEntity";
import type { TakmirRepositoryPort } from "@/modules/takmirs/domain/interfaces/TakmirRepositoryPort";
import type {
  AddTakmirNuAmanahInput,
  TakmirNuAmanahDTO,
} from "@/modules/takmirs/domain/types/TakmirTypes";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class AddTakmirNuAmanahUseCase {
  constructor(
    private readonly takmirRepo: TakmirRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: AddTakmirNuAmanahInput,
    meta: RequestMetadata,
  ): Promise<Result<TakmirNuAmanahDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const ownershipCheck = assertMosqueOwnership(authCheck.value, input.mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    const takmir = await this.takmirRepo.findById(input.takmirId);
    if (!takmir || takmir.deletedAt !== null) {
      return err(new NotFoundError("Takmir tidak ditemukan."));
    }

    // Anti-IDOR: ensure the referenced takmir belongs to the actor's mosque
    const takmirOwnership = assertMosqueOwnership(authCheck.value, takmir.mosqueId);
    if (!takmirOwnership.ok) return err(takmirOwnership.error);

    const validated = validateTakmirNuAmanahInput(input);
    if (!validated.ok) return err(validated.error);

    const created = await this.takmirRepo.addNuAmanah(validated.value);

    await this.auditLogger.log({
      action: "TAKMIR_NU_AMANAH_ADDED",
      entityType: "TakmirNuAmanah",
      entityId: created.id,
      userId: authCheck.value.userId,
      mosqueId: takmir.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        takmirId: takmir.id,
        orgType: created.orgType,
        orgName: created.orgName,
      },
    });

    return ok(created);
  }
}
