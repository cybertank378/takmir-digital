import type {
  DomainBrandingRequestStatus,
  DomainBrandingRequestType,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";

export interface SubmitBrandingRequestRequestDTO {
  readonly mosqueId: string;
  readonly type: DomainBrandingRequestType;
  readonly notes: string | null;
}

export interface ProcessBrandingRequestRequestDTO {
  readonly requestId: string;
  readonly status: DomainBrandingRequestStatus;
  readonly adminNotes: string | null;
}
