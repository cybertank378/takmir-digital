import type { PublicationStatus } from "@/libs/enums";
import type { PublicationSlaState } from "@/modules/publication/domain/types/PublicationMetadata";

export interface PublicationEvidenceResponseDTO {
    readonly id: string;
    readonly fileName: string;
    readonly mimeType: string;
    readonly sizeBytes: number;
    readonly sortOrder: number;
    readonly url: string;
}

export interface PublicationResponseDTO {
    readonly id: string;
    readonly mosqueId: string;
    readonly mosqueName: string;
    readonly mosqueLtmnuCode: string;
    readonly submittedById: string;
    readonly submittedByName: string;
    readonly chronology: string;
    readonly status: PublicationStatus;
    readonly submittedAt: string;
    readonly slaDueAt: string;
    readonly slaState: PublicationSlaState;
    readonly remainingHours: number;
    readonly reviewedById: string | null;
    readonly reviewedByName: string | null;
    readonly reviewedAt: string | null;
    readonly reviewNotes: string | null;
    readonly evidences: readonly PublicationEvidenceResponseDTO[];
}

export interface PaginatedPublicationResponseDTO {
    readonly items: readonly PublicationResponseDTO[];
    readonly total: number;
    readonly page: number;
    readonly limit: number;
    readonly totalPages: number;
}