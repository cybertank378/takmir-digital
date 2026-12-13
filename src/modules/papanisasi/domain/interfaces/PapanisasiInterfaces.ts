import type { PapanisasiStatus } from "@/libs/enums";
import type { PapanisasiReviewDecision } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type { NormalizedPapanisasiQuery } from "@/modules/papanisasi/domain/types/PapanisasiFilter";
import type {
  MosquePapanisasiEligibility,
  PapanisasiPhotoRecord,
  PapanisasiRequestRecord,
} from "@/modules/papanisasi/domain/types/PapanisasiMetadata";

export interface CreatePapanisasiPersistenceInput {
  readonly mosqueId: string;
  readonly submittedById: string;
  readonly positionDescription: string;
  readonly status: PapanisasiStatus;
  readonly submittedAt: Date;
  readonly photos: readonly {
    readonly storageKey: string;
    readonly fileName: string;
    readonly mimeType: string;
    readonly sizeBytes: number;
    readonly sortOrder: number;
  }[];
}

export interface ReviewPapanisasiPersistenceInput {
  readonly id: string;
  readonly decision: PapanisasiReviewDecision;
  readonly reviewedById: string;
  readonly reviewedAt: Date;
  readonly reviewNotes: string | null;
}

export interface PapanisasiRepositoryPort {
  findMosqueEligibility(mosqueId: string): Promise<MosquePapanisasiEligibility | null>;
  hasActiveRequestForMosque(mosqueId: string): Promise<boolean>;
  createWithPhotos(input: CreatePapanisasiPersistenceInput): Promise<PapanisasiRequestRecord>;
  findById(id: string): Promise<PapanisasiRequestRecord | null>;
  paginate(query: NormalizedPapanisasiQuery): Promise<{
    readonly items: readonly PapanisasiRequestRecord[];
    readonly total: number;
  }>;
  review(input: ReviewPapanisasiPersistenceInput): Promise<PapanisasiRequestRecord>;
  findPhotoById(id: string): Promise<PapanisasiPhotoRecord | null>;
}
