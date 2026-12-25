import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MasterDataDeleteResponseDTO } from "@/modules/master-data/domain/dto/MasterDataResponseDTO";
import type { MasterDataRepositoryPort } from "@/modules/master-data/domain/interfaces/MasterDataRepositoryPort";
import { authorizeMasterDataWrite } from "@/modules/master-data/domain/policies/MasterDataAuthorizationPolicy";
import type { MasterDataEntity } from "@/modules/master-data/domain/types/MasterDataTypes";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

export class DeleteMasterDataUseCase {
  constructor(
    private readonly repo: MasterDataRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute<E extends MasterDataEntity>(
    actor: AuthenticatedActor | null,
    entity: E,
    id: string,
    meta: RequestMetadata,
  ): Promise<Result<MasterDataDeleteResponseDTO, DomainError>> {
    const auth = authorizeMasterDataWrite(actor);
    if (!auth.ok) {
      return err(auth.error);
    }

    const deactivated = await this.repo.deactivate(entity, id);
    if (!deactivated) {
      return err(new NotFoundError("Data master tidak ditemukan."));
    }

    await this.auditLogger.log({
      action: "MASTER_DATA_DEACTIVATED",
      entityType: `MasterData:${entity}`,
      entityId: deactivated.id,
      userId: auth.value.userId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { entity },
    });

    return ok({
      id: deactivated.id,
      entity,
      isActive: false,
      message: "Data master berhasil dinonaktifkan.",
    });
  }
}
