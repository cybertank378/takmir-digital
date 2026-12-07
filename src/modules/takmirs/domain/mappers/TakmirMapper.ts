import type { TakmirEntity } from "@/modules/takmirs/domain/entities/TakmirEntity";
import type { TakmirDTO, TakmirNuAmanahDTO } from "@/modules/takmirs/domain/types/TakmirTypes";

export function toTakmirDTO(entity: TakmirEntity): TakmirDTO {
  return entity.toDTO();
}

export function toTakmirNuAmanahDTO(row: TakmirNuAmanahDTO): TakmirNuAmanahDTO {
  return {
    id: row.id,
    takmirId: row.takmirId,
    takmirName: row.takmirName,
    orgType: row.orgType,
    orgName: row.orgName,
    orgLevel: row.orgLevel,
    position: row.position,
    servicePeriod: row.servicePeriod,
    notes: row.notes,
  };
}
