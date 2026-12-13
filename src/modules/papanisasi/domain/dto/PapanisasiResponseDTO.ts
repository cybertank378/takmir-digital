import type { PapanisasiStatus } from "@/libs/enums";

export interface PapanisasiPhotoResponseDTO {
  readonly id: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly sortOrder: number;
  readonly url: string;
}

export interface PapanisasiResponseDTO {
  readonly id: string;
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly mosqueLtmnuCode: string;
  readonly mosqueDistrictName: string;
  readonly submittedById: string;
  readonly submittedByName: string;
  readonly positionDescription: string;
  readonly status: PapanisasiStatus;
  readonly submittedAt: string;
  readonly reviewedById: string | null;
  readonly reviewedByName: string | null;
  readonly reviewedAt: string | null;
  readonly reviewNotes: string | null;
  readonly photos: readonly PapanisasiPhotoResponseDTO[];
}

export interface PaginatedPapanisasisResponseDTO {
  readonly items: readonly PapanisasiResponseDTO[];
  readonly total: number;
  readonly page: number;
  readonly limit: number;
  readonly totalPages: number;
}
