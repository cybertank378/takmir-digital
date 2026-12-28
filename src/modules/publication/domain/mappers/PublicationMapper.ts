import type {
  PublicationEvidenceRow,
  PublicationRequestRow,
} from "@/modules/publication/domain/builders/PublicationQueryBuilder";
import type {
  PublicationEvidenceResponseDTO,
  PublicationResponseDTO,
} from "@/modules/publication/domain/dto/PublicationResponseDTO";
import type {
  PublicationEvidenceRecord,
  PublicationRequestRecord,
} from "@/modules/publication/domain/types/PublicationMetadata";
import { PublicationSla } from "@/modules/publication/domain/value-objects/PublicationSla";

export function mapPublicationRowToRecord(row: PublicationRequestRow): PublicationRequestRecord {
  return {
    id: row.id,
    mosqueId: row.mosqueId,
    mosqueName: row.mosque.name,
    mosqueLtmnuCode: row.mosque.ltmnuCode ?? "",
    mosqueDistrictCode: row.mosque.districtCode,
    submittedById: row.submittedById,
    submittedByName: row.submittedBy.name,
    chronology: row.chronology,
    status: row.status,
    submittedAt: row.submittedAt,
    slaDueAt: row.slaDueAt,
    reviewedById: row.reviewedById,
    reviewedByName: row.reviewedBy ? row.reviewedBy.name : null,
    reviewedAt: row.reviewedAt,
    reviewNotes: row.reviewNotes,
    evidences: row.evidences.map((ev) => ({
      id: ev.id,
      publicationRequestId: ev.publicationRequestId,
      storageKey: ev.storageKey,
      fileName: ev.fileName,
      mimeType: ev.mimeType,
      sizeBytes: ev.sizeBytes,
      sortOrder: ev.sortOrder,
      createdAt: ev.createdAt,
    })),
  };
}

export function mapPublicationEvidenceRowToRecord(
  evidence: PublicationEvidenceRow,
): PublicationEvidenceRecord {
  return {
    id: evidence.id,
    publicationRequestId: evidence.publicationRequestId,
    storageKey: evidence.storageKey,
    fileName: evidence.fileName,
    mimeType: evidence.mimeType,
    sizeBytes: evidence.sizeBytes,
    sortOrder: evidence.sortOrder,
    createdAt: evidence.createdAt,
  };
}

export function mapEvidenceToDTO(
  evidence: PublicationEvidenceRecord,
): PublicationEvidenceResponseDTO {
  return {
    id: evidence.id,
    fileName: evidence.fileName,
    mimeType: evidence.mimeType,
    sizeBytes: evidence.sizeBytes,
    sortOrder: evidence.sortOrder,
    url: `/api/publications/evidences/${encodeURIComponent(evidence.id)}`,
  };
}

export function mapPublicationToDTO(
  record: PublicationRequestRecord,
  now: Date = new Date(),
): PublicationResponseDTO {
  const sla = PublicationSla.restore(record.submittedAt, record.slaDueAt);
  const remainingHours = Math.round((sla.getRemainingMs(now) / (60 * 60 * 1000)) * 10) / 10;

  return {
    id: record.id,
    mosqueId: record.mosqueId,
    mosqueName: record.mosqueName,
    mosqueLtmnuCode: record.mosqueLtmnuCode,
    submittedById: record.submittedById,
    submittedByName: record.submittedByName,
    chronology: record.chronology,
    status: record.status,
    submittedAt: record.submittedAt.toISOString(),
    slaDueAt: record.slaDueAt.toISOString(),
    slaState: sla.getState(record.status, now),
    remainingHours,
    reviewedById: record.reviewedById,
    reviewedByName: record.reviewedByName,
    reviewedAt: record.reviewedAt ? record.reviewedAt.toISOString() : null,
    reviewNotes: record.reviewNotes,
    evidences: record.evidences.map(mapEvidenceToDTO),
  };
}
