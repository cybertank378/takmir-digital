export type DomainBrandingRequestType = "PUBLIKASI_PORTAL" | "QR_CODE_LTMNU" | "PLANG_PAPANISASI";

export type DomainBrandingRequestStatus = "DIAJUKAN" | "DIPROSES" | "SELESAI" | "DITOLAK";

export interface BrandingRequestDTO {
  readonly id: string;
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly mosqueLtmnuCode?: string;
  readonly mosqueDistrictCode?: string | null;
  readonly requestedById: string;
  readonly type: DomainBrandingRequestType;
  readonly status: DomainBrandingRequestStatus;
  readonly notes: string | null;
  readonly adminNotes: string | null;
  readonly processedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface MosqueBrandingEligibility {
  readonly id: string;
  readonly name: string;
  readonly ltmnuCode: string;
  readonly districtCode?: string | null;
  readonly verificationStatus: string;
  readonly publicationStatus: string;
}

export interface SubmitBrandingRequestInput {
  readonly mosqueId: string;
  readonly type: DomainBrandingRequestType;
}

export interface ProcessBrandingRequestInput {
  readonly requestId: string;
  readonly status: "DIPROSES" | "SELESAI" | "DITOLAK";
  readonly adminNotes?: string | null;
}
