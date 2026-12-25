import type { NormalizedMasterDataQuery } from "@/modules/master-data/domain/builders/MasterDataQueryBuilder";
import type {
  CreateMasterDataInputMap,
  UpdateMasterDataInputMap,
} from "@/modules/master-data/domain/dto/MasterDataRequestDTO";
import type { MasterDataListResponseDTO } from "@/modules/master-data/domain/dto/MasterDataResponseDTO";
import type {
  MasterDataEntity,
  MasterDataItemMap,
} from "@/modules/master-data/domain/types/MasterDataTypes";

export interface MasterDataRepositoryPort {
  list<E extends MasterDataEntity>(
    entity: E,
    query: NormalizedMasterDataQuery,
  ): Promise<MasterDataListResponseDTO<E>>;

  findById<E extends MasterDataEntity>(entity: E, id: string): Promise<MasterDataItemMap[E] | null>;

  create<E extends MasterDataEntity>(
    entity: E,
    input: CreateMasterDataInputMap[E],
  ): Promise<MasterDataItemMap[E]>;

  update<E extends MasterDataEntity>(
    entity: E,
    id: string,
    input: UpdateMasterDataInputMap[E],
  ): Promise<MasterDataItemMap[E] | null>;

  deactivate<E extends MasterDataEntity>(
    entity: E,
    id: string,
  ): Promise<MasterDataItemMap[E] | null>;
}
