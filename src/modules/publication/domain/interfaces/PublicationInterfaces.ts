import type { PublicationStatus, VerificationStatus } from "@/libs/enums";
import type { NormalizedPublicationQuery } from "@/modules/publication/domain/builders/PublicationQueryBuilder";
import type {
    PublicationEvidenceRecord,
    PublicationRequestRecord,
} from "@/modules/publication/domain/types/PublicationMetadata";

export interface CreatePublicationPersistenceInput {
    readonly mosqueId: string;
    readonly submittedById: string;
    readonly chronology: string;
    readonly status: PublicationStatus;
    readonly submittedAt: Date;
    readonly slaDueAt: Date;
    readonly evidences: readonly {
        readonly storageKey: string;
        readonly fileName: string;
        readonly mimeType: string;
        readonly sizeBytes: number;
        readonly sortOrder: number;
    }[];
}

export interface ReviewPublicationPersistenceInput {
    readonly id: string;
    readonly mosqueId: string;
    readonly decision: "DISETUJUI" | "DITOLAK";
    readonly reviewedById: string;
    readonly reviewedAt: Date;
    readonly reviewNotes: string | null;
}

export interface MosquePublicationEligibility {
    readonly id: string;
    readonly verificationStatus: VerificationStatus;
    readonly publicationStatus: PublicationStatus;
}

export interface PublicationRepositoryPort {
    findMosqueEligibility(
        mosqueId: string,
    ): Promise<MosquePublicationEligibility | null>;
    hasPendingRequestForMosque(mosqueId: string): Promise<boolean>;
    createWithEvidences(
        input: CreatePublicationPersistenceInput,
    ): Promise<PublicationRequestRecord>;
    findById(id: string): Promise<PublicationRequestRecord | null>;
    paginate(
        query: NormalizedPublicationQuery,
    ): Promise<{
        readonly items: readonly PublicationRequestRecord[];
        readonly total: number;
    }>;
    reviewAndSyncMosque(
        input: ReviewPublicationPersistenceInput,
    ): Promise<PublicationRequestRecord>;
    findEvidenceById(id: string): Promise<PublicationEvidenceRecord | null>;
}