import type {
  FacilityFullRow,
  FacilityRow,
} from "@/modules/facilities/domain/builders/FacilityQueryBuilder";
import { MosqueFacilityEntity } from "@/modules/facilities/domain/entities/MosqueFacilityEntity";
import type { FacilityDTO } from "@/modules/facilities/domain/types/FacilityTypes";

export function toFacilityDTO(entity: MosqueFacilityEntity): FacilityDTO {
  return entity.toDTO();
}

export function mapFacilityRowToDTO(row: FacilityRow): FacilityDTO {
  return {
    id: row.id,
    mosqueId: row.mosqueId,
    category: row.category,
    name: row.name,
    unit: row.unit,
    qty: row.qty,
    condition: row.condition,
    notes: row.notes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function mapFacilityRowToEntity(row: FacilityFullRow): MosqueFacilityEntity {
  return MosqueFacilityEntity.reconstitute(row.id, {
    mosqueId: row.mosqueId,
    category: row.category,
    name: row.name,
    unit: row.unit,
    qty: row.qty,
    condition: row.condition,
    notes: row.notes,
    deletedAt: row.deletedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}
