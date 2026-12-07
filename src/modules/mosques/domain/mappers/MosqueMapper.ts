import type { MosqueEntity } from "@/modules/mosques/domain/entities/MosqueEntity";
import type { MosqueProfileDTO } from "@/modules/mosques/domain/types/MosqueTypes";

export function toMosqueProfileDTO(entity: MosqueEntity): MosqueProfileDTO {
  return entity.toProfileDTO();
}
