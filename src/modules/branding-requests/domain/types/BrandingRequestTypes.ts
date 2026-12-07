export type DomainBrandingRequestType = "QR_CODE_LTMNU" | "PLANG_PAPANISASI";

export type DomainBrandingRequestStatus = "DIAJUKAN" | "DIPROSES" | "SELESAI" | "DITOLAK";

export interface BrandingRequestDTO {
  readonly id: string;
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly requestedById: string;
  readonly type: DomainBrandingRequestType;
  readonly status: DomainBrandingRequestStatus;
  readonly notes: string | null;
  readonly adminNotes: string | null;
  readonly processedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface SubmitBrandingRequestInput {
  readonly mosqueId: string;
  readonly type: DomainBrandingRequestType;
  readonly notes?: string | null;
}

export interface ProcessBrandingRequestInput {
  readonly requestId: string;
  readonly status: "DIPROSES" | "SELESAI" | "DITOLAK";
  readonly adminNotes?: string | null;
}
