import type { MosqueFacilityEntity } from "@/modules/facilities/domain/entities/MosqueFacilityEntity";
import type { FacilityDTO } from "@/modules/facilities/domain/types/FacilityTypes";

export function toFacilityDTO(entity: MosqueFacilityEntity): FacilityDTO {
  return entity.toDTO();
}
