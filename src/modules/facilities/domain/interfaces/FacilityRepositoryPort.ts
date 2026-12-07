import type { DefaultFacilityItem } from "@/modules/facilities/domain/constants/defaultFacilities";
import type { MosqueFacilityEntity } from "@/modules/facilities/domain/entities/MosqueFacilityEntity";
import type {
  FacilityDTO,
  UpsertFacilityInput,
} from "@/modules/facilities/domain/types/FacilityTypes";

export interface FacilityRepositoryPort {
  countActiveByMosque(mosqueId: string): Promise<number>;
  seedDefaults(mosqueId: string, items: readonly DefaultFacilityItem[]): Promise<number>;
  listActiveByMosque(mosqueId: string): Promise<readonly FacilityDTO[]>;
  findById(facilityId: string): Promise<MosqueFacilityEntity | null>;
  upsert(input: UpsertFacilityInput): Promise<FacilityDTO>;
  softDelete(facilityId: string, mosqueId: string, deletedAt: Date): Promise<void>;
}
