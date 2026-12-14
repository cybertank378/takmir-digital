import type { PapanisasiStatus } from "@/libs/enums";

export type PapanisasiReviewDecision = "DISETUJUI" | "PERLU_REVISI" | "DITOLAK";

export interface UploadedPapanisasiPhotoDTO {
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly buffer: Buffer;
}

export interface SubmitPapanisasiRequestDTO {
  readonly mosqueId: string;
  readonly positionDescription: string;
  readonly files: readonly UploadedPapanisasiPhotoDTO[];
}

export interface ReviewPapanisasiRequestDTO {
  readonly papanisasiRequestId: string;
  readonly decision: PapanisasiReviewDecision;
  readonly reviewNotes?: string;
}

export interface PaginatePapanisasisRequestDTO {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly status?: PapanisasiStatus;
  readonly mosqueId?: string;
}
