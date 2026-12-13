import type {
    AccountStatus,
    BrandingRequestStatus,
    PublicationStatus,
    VerificationStatus,
} from "@/libs/enums";

export interface NotificationMetadata {
    readonly mosqueName?: string;
    readonly ltmnuCode?: string;
    readonly verificationStatus?: VerificationStatus;
    readonly publicationStatus?: PublicationStatus;
    readonly accountStatus?: AccountStatus;
    readonly brandingStatus?: BrandingRequestStatus;
    readonly notes?: string;
    readonly triggeredByUserId?: string;
    readonly extra?: Record<string, unknown>;
}