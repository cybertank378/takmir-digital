import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { UpdateMasterDataInputMap } from "@/modules/master-data/domain/dto/MasterDataRequestDTO";
import type { MasterDataRepositoryPort } from "@/modules/master-data/domain/interfaces/MasterDataRepositoryPort";
import { authorizeMasterDataWrite } from "@/modules/master-data/domain/policies/MasterDataAuthorizationPolicy";
import type {
  MasterDataEntity,
  MasterDataItemMap,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

export class UpdateMasterDataUseCase {
  constructor(
    private readonly repo: MasterDataRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute<E extends MasterDataEntity>(
    actor: AuthenticatedActor | null,
    entity: E,
    id: string,
    input: UpdateMasterDataInputMap[E],
    meta: RequestMetadata,
  ): Promise<Result<MasterDataItemMap[E], DomainError>> {
    const auth = authorizeMasterDataWrite(actor);
    if (!auth.ok) {
      return err(auth.error);
    }

    try {
      const updated = await this.repo.update(entity, id, input);
      if (!updated) {
        return err(new NotFoundError("Data master tidak ditemukan."));
      }

      await this.auditLogger.log({
        action: "MASTER_DATA_UPDATED",
        entityType: `MasterData:${entity}`,
        entityId: updated.id,
        userId: auth.value.userId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { entity },
      });

      return ok(updated);
    } catch (error) {
      if (error instanceof DomainError) {
        return err(error);
      }
      throw error;
    }
  }
}
