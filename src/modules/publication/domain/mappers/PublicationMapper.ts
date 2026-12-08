import type {
    PublicationEvidenceResponseDTO,
    PublicationResponseDTO,
} from "@/modules/publication/domain/dto/PublicationResponseDTO";
import type {
    PublicationEvidenceRecord,
    PublicationRequestRecord,
} from "@/modules/publication/domain/types/PublicationMetadata";
import { PublicationSla } from "@/modules/publication/domain/value-objects/PublicationSla";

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