import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { CreateMasterDataUseCase } from "@/modules/master-data/application/usecases/CreateMasterDataUseCase";
import type { DeleteMasterDataUseCase } from "@/modules/master-data/application/usecases/DeleteMasterDataUseCase";
import type { GetMasterDataByIdUseCase } from "@/modules/master-data/application/usecases/GetMasterDataByIdUseCase";
import type { ListMasterDataUseCase } from "@/modules/master-data/application/usecases/ListMasterDataUseCase";
import type { UpdateMasterDataUseCase } from "@/modules/master-data/application/usecases/UpdateMasterDataUseCase";
import type {
  CreateMasterDataInputMap,
  ListMasterDataQueryDTO,
  UpdateMasterDataInputMap,
} from "@/modules/master-data/domain/dto/MasterDataRequestDTO";
import type {
  MasterDataDeleteResponseDTO,
  MasterDataListResponseDTO,
} from "@/modules/master-data/domain/dto/MasterDataResponseDTO";
import type {
  MasterDataEntity,
  MasterDataItemMap,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import type { AuthenticatedActor } from "@/security/Permissions";

export class MasterDataService {
  constructor(
    private readonly listUseCase: ListMasterDataUseCase,
    private readonly getByIdUseCase: GetMasterDataByIdUseCase,
    private readonly createUseCase: CreateMasterDataUseCase,
    private readonly updateUseCase: UpdateMasterDataUseCase,
    private readonly deleteUseCase: DeleteMasterDataUseCase,
  ) {}

  list<E extends MasterDataEntity>(
    actor: AuthenticatedActor | null,
    entity: E,
    query: ListMasterDataQueryDTO = {},
  ): Promise<Result<MasterDataListResponseDTO<E>, DomainError>> {
    return this.listUseCase.execute(actor, entity, query);
  }

  getById<E extends MasterDataEntity>(
    actor: AuthenticatedActor | null,
    entity: E,
    id: string,
  ): Promise<Result<MasterDataItemMap[E], DomainError>> {
    return this.getByIdUseCase.execute(actor, entity, id);
  }

  create<E extends MasterDataEntity>(
    actor: AuthenticatedActor | null,
    entity: E,
    input: CreateMasterDataInputMap[E],
    meta: RequestMetadata,
  ): Promise<Result<MasterDataItemMap[E], DomainError>> {
    return this.createUseCase.execute(actor, entity, input, meta);
  }

  update<E extends MasterDataEntity>(
    actor: AuthenticatedActor | null,
    entity: E,
    id: string,
    input: UpdateMasterDataInputMap[E],
    meta: RequestMetadata,
  ): Promise<Result<MasterDataItemMap[E], DomainError>> {
    return this.updateUseCase.execute(actor, entity, id, input, meta);
  }

  deactivate<E extends MasterDataEntity>(
    actor: AuthenticatedActor | null,
    entity: E,
    id: string,
    meta: RequestMetadata,
  ): Promise<Result<MasterDataDeleteResponseDTO, DomainError>> {
    return this.deleteUseCase.execute(actor, entity, id, meta);
  }
}
