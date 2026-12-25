import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { MasterDataRepositoryPort } from "@/modules/master-data/domain/interfaces/MasterDataRepositoryPort";
import { authorizeMasterDataRead } from "@/modules/master-data/domain/policies/MasterDataAuthorizationPolicy";
import type {
  MasterDataEntity,
  MasterDataItemMap,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import type { AuthenticatedActor } from "@/security/Permissions";

export class GetMasterDataByIdUseCase {
  constructor(private readonly repo: MasterDataRepositoryPort) {}

  async execute<E extends MasterDataEntity>(
    actor: AuthenticatedActor | null,
    entity: E,
    id: string,
  ): Promise<Result<MasterDataItemMap[E], DomainError>> {
    const auth = authorizeMasterDataRead(actor);
    if (!auth.ok) {
      return err(auth.error);
    }

    const item = await this.repo.findById(entity, id);
    if (!item) {
      return err(new NotFoundError("Data master tidak ditemukan."));
    }

    return ok(item);
  }
}
