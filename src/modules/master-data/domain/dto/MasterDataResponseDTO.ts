import type { PaginatedResultDTO } from "@/core/base/PaginationDTO";
import type {
  MasterDataEntity,
  MasterDataItemMap,
} from "@/modules/master-data/domain/types/MasterDataTypes";

export interface MasterDataFacetsDTO {
  readonly districts?: readonly { readonly code: string; readonly name: string }[];
  readonly categories?: readonly string[];
  readonly referenceTypes?: readonly string[];
}

export interface MasterDataListResponseDTO<E extends MasterDataEntity = MasterDataEntity>
  extends PaginatedResultDTO<MasterDataItemMap[E]> {
  readonly entity: E;
  readonly facets?: MasterDataFacetsDTO;
}

export interface MasterDataDeleteResponseDTO {
  readonly id: string;
  readonly entity: MasterDataEntity;
  readonly isActive: false;
  readonly message: string;
}
