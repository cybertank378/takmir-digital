import type {
    AccountStatus,
    BrandingRequestStatus,
    PapanisasiStatus,
    PublicationStatus,
    VerificationStatus,
} from "@/libs/enums";

export type NotificationWorkflowPhase =
    | "PHASE_1_SUBMISSION"
    | "PHASE_2_ESCALATION"
    | "PHASE_3_DECISION";

export interface NotificationMetadata {
    readonly mosqueName?: string;
    readonly ltmnuCode?: string;
    readonly referenceId?: string;
    readonly phase?: NotificationWorkflowPhase;
    readonly serviceLabel?: string;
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