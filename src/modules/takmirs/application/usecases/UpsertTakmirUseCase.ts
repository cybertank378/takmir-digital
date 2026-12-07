import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import { TakmirEntity } from "@/modules/takmirs/domain/entities/TakmirEntity";
import type { TakmirRepositoryPort } from "@/modules/takmirs/domain/interfaces/TakmirRepositoryPort";
import type { TakmirDTO, UpsertTakmirInput } from "@/modules/takmirs/domain/types/TakmirTypes";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class UpsertTakmirUseCase {
  constructor(
    private readonly takmirRepo: TakmirRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: UpsertTakmirInput,
    meta: RequestMetadata,
  ): Promise<Result<TakmirDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const ownershipCheck = assertMosqueOwnership(authCheck.value, input.mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    if (input.id) {
      const existing = await this.takmirRepo.findById(input.id);
      if (!existing || existing.deletedAt !== null) {
        return err(new NotFoundError("Data takmir tidak ditemukan."));
      }
      const existingOwnership = assertMosqueOwnership(authCheck.value, existing.mosqueId);
      if (!existingOwnership.ok) return err(existingOwnership.error);
    }

    const validated = TakmirEntity.validateInput(input);
    if (!validated.ok) return err(validated.error);

    const saved = await this.takmirRepo.upsertWithPosition(validated.value);

    await this.auditLogger.log({
      action: input.id ? "TAKMIR_UPDATED" : "TAKMIR_CREATED",
      entityType: "Takmir",
      entityId: saved.id,
      userId: authCheck.value.userId,
      mosqueId: saved.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { fullName: saved.fullName },
    });

    return ok(saved);
  }
}
