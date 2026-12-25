import type {
  TakmirNuAmanahWithTakmirRow,
  TakmirWithPositionRow,
} from "@/modules/takmirs/domain/builders/TakmirQueryBuilder";
import { TakmirEntity } from "@/modules/takmirs/domain/entities/TakmirEntity";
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

function mapPositionRow(row: TakmirWithPositionRow["positions"][number] | undefined) {
  return row
    ? {
        id: row.id,
        takmirId: row.takmirId,
        mosqueId: row.mosqueId,
        primaryRole: row.primaryRole,
        bidang: row.bidang,
        additionalTasks: row.additionalTasks,
        servicePeriod: row.servicePeriod,
        isActive: row.isActive,
        competencies: row.competencies,
      }
    : null;
}

export function mapTakmirRowToDTO(row: TakmirWithPositionRow): TakmirDTO {
  return {
    id: row.id,
    mosqueId: row.mosqueId,
    fullName: row.fullName,
    gender: row.gender,
    birthPlace: row.birthPlace,
    birthDate: row.birthDate,
    lastEducation: row.lastEducation,
    pesantrenEducation: row.pesantrenEducation,
    pesantrenName: row.pesantrenName,
    phone: row.phone,
    address: row.address,
    position: mapPositionRow(row.positions[0]),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function mapTakmirRowToEntity(row: TakmirWithPositionRow): TakmirEntity {
  return TakmirEntity.reconstitute(row.id, {
    mosqueId: row.mosqueId,
    fullName: row.fullName,
    gender: row.gender,
    birthPlace: row.birthPlace,
    birthDate: row.birthDate,
    lastEducation: row.lastEducation,
    pesantrenEducation: row.pesantrenEducation,
    pesantrenName: row.pesantrenName,
    phone: row.phone,
    address: row.address,
    deletedAt: row.deletedAt,
    position: mapPositionRow(row.positions[0]),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function mapTakmirNuAmanahRowToDTO(row: TakmirNuAmanahWithTakmirRow): TakmirNuAmanahDTO {
  return {
    id: row.id,
    takmirId: row.takmirId,
    takmirName: row.takmir.fullName,
    orgType: row.orgType,
    orgName: row.orgName,
    orgLevel: row.orgLevel,
    position: row.position,
    servicePeriod: row.servicePeriod,
    notes: row.notes,
  };
}
