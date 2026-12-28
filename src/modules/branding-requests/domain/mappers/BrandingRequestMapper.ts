import type { BrandingRequestRow } from "@/modules/branding-requests/domain/builders/BrandingRequestQueryBuilder";
import { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type { BrandingRequestDTO } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";

export function toBrandingRequestDTO(entity: BrandingRequestEntity): BrandingRequestDTO {
  return entity.toDTO();
}

export function mapBrandingRequestRowToEntity(row: BrandingRequestRow): BrandingRequestEntity {
  return BrandingRequestEntity.reconstitute(row.id, {
    mosqueId: row.mosqueId,
    mosqueName: row.mosque.name,
    mosqueLtmnuCode: row.mosque.ltmnuCode ?? undefined,
    mosqueDistrictCode: row.mosque.districtCode,
    requestedById: row.requestedById,
    type: row.type,
    status: row.status,
    notes: row.notes,
    adminNotes: row.adminNotes,
    processedAt: row.processedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function mapBrandingRequestRowToDTO(row: BrandingRequestRow): BrandingRequestDTO {
  return {
    id: row.id,
    mosqueId: row.mosqueId,
    mosqueName: row.mosque.name,
    mosqueLtmnuCode: row.mosque.ltmnuCode ?? undefined,
    mosqueDistrictCode: row.mosque.districtCode,
    requestedById: row.requestedById,
    type: row.type,
    status: row.status,
    notes: row.notes,
    adminNotes: row.adminNotes,
    processedAt: row.processedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
