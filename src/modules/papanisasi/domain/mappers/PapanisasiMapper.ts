import type {
  PapanisasiPhotoWithMosqueRow,
  PapanisasiRowWithRelations,
} from "@/modules/papanisasi/domain/builders/PapanisasiQueryBuilder";
import type {
  PapanisasiPhotoResponseDTO,
  PapanisasiResponseDTO,
} from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import type {
  PapanisasiPhotoRecord,
  PapanisasiRequestRecord,
} from "@/modules/papanisasi/domain/types/PapanisasiMetadata";

export function mapPapanisasiRowToRecord(row: PapanisasiRowWithRelations): PapanisasiRequestRecord {
  return {
    id: row.id,
    mosqueId: row.mosqueId,
    mosqueName: row.mosque.name,
    mosqueLtmnuCode: row.mosque.ltmnuCode ?? "",
    mosqueDistrictCode: row.mosque.districtCode,
    mosqueDistrictName: row.mosque.district.name,
    submittedById: row.submittedById,
    submittedByName: row.submittedBy.name,
    positionDescription: row.positionDescription,
    status: row.status,
    submittedAt: row.submittedAt,
    reviewedById: row.reviewedById,
    reviewedByName: row.reviewedBy?.name ?? null,
    reviewedAt: row.reviewedAt,
    reviewNotes: row.reviewNotes,
    photos: row.photos.map((photo) => ({
      id: photo.id,
      papanisasiRequestId: photo.papanisasiRequestId,
      mosqueId: row.mosqueId,
      storageKey: photo.storageKey,
      fileName: photo.fileName,
      mimeType: photo.mimeType,
      sizeBytes: photo.sizeBytes,
      sortOrder: photo.sortOrder,
      createdAt: photo.createdAt,
    })),
  };
}

export function mapPapanisasiPhotoRowToRecord(
  photo: PapanisasiPhotoWithMosqueRow,
): PapanisasiPhotoRecord {
  return {
    id: photo.id,
    papanisasiRequestId: photo.papanisasiRequestId,
    mosqueId: photo.papanisasiRequest.mosqueId,
    storageKey: photo.storageKey,
    fileName: photo.fileName,
    mimeType: photo.mimeType,
    sizeBytes: photo.sizeBytes,
    sortOrder: photo.sortOrder,
    createdAt: photo.createdAt,
  };
}

export function mapPapanisasiPhotoToDTO(photo: PapanisasiPhotoRecord): PapanisasiPhotoResponseDTO {
  return {
    id: photo.id,
    fileName: photo.fileName,
    mimeType: photo.mimeType,
    sizeBytes: photo.sizeBytes,
    sortOrder: photo.sortOrder,
    url: `/api/files/${encodeURIComponent(photo.id)}`,
  };
}

export function mapPapanisasiToDTO(record: PapanisasiRequestRecord): PapanisasiResponseDTO {
  return {
    id: record.id,
    mosqueId: record.mosqueId,
    mosqueName: record.mosqueName,
    mosqueLtmnuCode: record.mosqueLtmnuCode,
    mosqueDistrictName: record.mosqueDistrictName,
    submittedById: record.submittedById,
    submittedByName: record.submittedByName,
    positionDescription: record.positionDescription,
    status: record.status,
    submittedAt: record.submittedAt.toISOString(),
    reviewedById: record.reviewedById,
    reviewedByName: record.reviewedByName,
    reviewedAt: record.reviewedAt ? record.reviewedAt.toISOString() : null,
    reviewNotes: record.reviewNotes,
    photos: [...record.photos]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(mapPapanisasiPhotoToDTO),
  };
}
