import type {
  PapanisasiPhotoResponseDTO,
  PapanisasiResponseDTO,
} from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import type {
  PapanisasiPhotoRecord,
  PapanisasiRequestRecord,
} from "@/modules/papanisasi/domain/types/PapanisasiMetadata";

export function mapPapanisasiPhotoToDTO(
  photo: PapanisasiPhotoRecord,
): PapanisasiPhotoResponseDTO {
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
