import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { buildMasterDataQuery } from "@/modules/master-data/domain/builders/MasterDataQueryBuilder";
import type { ListMasterDataQueryDTO } from "@/modules/master-data/domain/dto/MasterDataRequestDTO";
import type { MasterDataListResponseDTO } from "@/modules/master-data/domain/dto/MasterDataResponseDTO";
import type { MasterDataRepositoryPort } from "@/modules/master-data/domain/interfaces/MasterDataRepositoryPort";
import { authorizeMasterDataRead } from "@/modules/master-data/domain/policies/MasterDataAuthorizationPolicy";
import type { MasterDataEntity } from "@/modules/master-data/domain/types/MasterDataTypes";
import type { AuthenticatedActor } from "@/security/Permissions";

export class ListMasterDataUseCase {
  constructor(private readonly repo: MasterDataRepositoryPort) {}

  async execute<E extends MasterDataEntity>(
    actor: AuthenticatedActor | null,
    entity: E,
    query: ListMasterDataQueryDTO = {},
  ): Promise<Result<MasterDataListResponseDTO<E>, DomainError>> {
    const auth = authorizeMasterDataRead(actor);
    if (!auth.ok) {
      return err(auth.error);
    }

    const normalized = buildMasterDataQuery(query);
    const result = await this.repo.list(entity, normalized);
    return ok(result);
  }
}
