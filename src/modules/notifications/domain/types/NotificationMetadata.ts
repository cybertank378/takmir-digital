import type {
    AccountStatus,
    BrandingRequestStatus,
    PapanisasiStatus,
    PublicationStatus,
    VerificationStatus,
} from "@/libs/enums";

export interface NotificationMetadata {
    readonly mosqueName?: string;
    readonly ltmnuCode?: string;
    readonly verificationStatus?: VerificationStatus;
    readonly publicationStatus?: PublicationStatus;
    readonly papanisasiStatus?: PapanisasiStatus;
    readonly accountStatus?: AccountStatus;
    readonly brandingStatus?: BrandingRequestStatus;
    readonly actionUrl?: string;
    readonly notes?: string;
    readonly triggeredByUserId?: string;
    readonly extra?: Record<string, unknown>;
}