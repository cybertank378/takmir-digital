import type { MosqueEntity } from "@/modules/mosques/domain/entities/MosqueEntity";
import type {
  DomainDocumentCategory,
  DomainVerificationStatus,
  MosqueDocumentDTO,
  PengurusDashboardDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";

export interface SaveProfileVersionInput {
  readonly mosque: MosqueEntity;
  readonly changedById: string;
  readonly reason: string;
  readonly oldData: Readonly<Record<string, unknown>>;
  readonly newData: Readonly<Record<string, unknown>>;
}

export interface AddMosqueDocumentInput {
  readonly mosqueId: string;
  readonly category: DomainDocumentCategory;
  readonly fileName: string;
  readonly storageKey: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly isPublic: boolean;
}

export interface MosqueDocumentStorageRecord extends MosqueDocumentDTO {
  readonly storageKey: string;
  readonly isPublic: boolean;
}

export interface MosqueRepositoryPort {
  findById(mosqueId: string): Promise<MosqueEntity | null>;
  getDashboardSummary(mosqueId: string): Promise<PengurusDashboardDTO | null>;
  saveProfileWithVersionHistory(input: SaveProfileVersionInput): Promise<MosqueEntity>;
  addDocument(input: AddMosqueDocumentInput): Promise<MosqueDocumentDTO>;
  findDocumentById(documentId: string): Promise<MosqueDocumentStorageRecord | null>;
  submitForVerification(input: {
    readonly mosqueId: string;
    readonly fromStatus: DomainVerificationStatus;
    readonly actorId: string;
    readonly notes: string;
  }): Promise<void>;
  requestPublication(input: { readonly mosqueId: string; readonly actorId: string }): Promise<void>;
}
