import type {
    AccountStatus,
    BrandingRequestStatus,
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    PapanisasiStatus,
    PublicationStatus,
    UserRole,
    VerificationStatus,
} from "@prisma/client";
import type { NotificationFilter } from "@/modules/notifications/domain/types/NotificationFilter";
import type { NotificationInclude } from "@/modules/notifications/domain/types/NotificationInclude";
import type {
    NotificationMetadata,
    NotificationWorkflowPhase,
} from "@/modules/notifications/domain/types/NotificationMetadata";

export type NotificationDeliveryMode = "async" | "sync";

export type NotificationSpecServiceType =
    | "qr_code"
    | "publikasi"
    | "verifikasi"
    | "papanisasi"
    | "akun";

export interface CreateNotificationRequestDTO {
    readonly userId: string;
    readonly roleTarget?: UserRole | null;
    readonly mosqueId?: string | null;
    readonly referenceId?: string | null;
    readonly category: NotificationCategory;
    readonly channel: NotificationChannel;
    readonly stateCode: string;
    readonly title: string;
    readonly message: string;
    readonly waStatus?: NotificationDeliveryStatus;
    readonly waAttempts?: number;
    readonly waNextRetryAt?: Date | null;
    readonly metadata?: NotificationMetadata | null;
}

export interface UpdateNotificationRequestDTO {
    readonly isRead?: boolean;
    readonly readAt?: Date | null;
    readonly waStatus?: NotificationDeliveryStatus;
    readonly waMessageId?: string | null;
    readonly waError?: string | null;
    readonly waAttempts?: number;
    readonly waNextRetryAt?: Date | null;
}

export interface PaginateNotificationsRequestDTO {
    readonly page: number;
    readonly limit: number;
    readonly filter: NotificationFilter;
    readonly include?: NotificationInclude;
}

export interface SendWorkflowStatusBlastRequestDTO {
    readonly actorId: string;
    readonly actorRole: UserRole;
    readonly category: NotificationCategory;
    readonly channel: NotificationChannel;
    readonly roleTarget?: UserRole;
    readonly mosqueId?: string;
    readonly referenceId?: string;
    readonly mosqueName?: string;
    readonly ltmnuCode?: string;
    readonly serviceLabel?: string;
    readonly phase?: NotificationWorkflowPhase;
    readonly customTitle?: string;
    readonly customMessage?: string;
    readonly verificationStatus?: VerificationStatus;
    readonly publicationStatus?: PublicationStatus;
    readonly papanisasiStatus?: PapanisasiStatus;
    readonly accountStatus?: AccountStatus;
    readonly brandingStatus?: BrandingRequestStatus;
    readonly actionUrl?: string;
    readonly targetRoles?: readonly UserRole[];
    readonly targetUserIds?: readonly string[];
    readonly notes?: string;
    readonly isSystemDispatch?: boolean;
    readonly deliveryMode?: NotificationDeliveryMode;
}

export interface TriggerWorkflowPhaseEventRequestDTO {
    readonly phase: NotificationWorkflowPhase;
    readonly type: NotificationSpecServiceType;
    readonly referenceId?: string;
    readonly mosqueId?: string;
    readonly mosqueName?: string;
    readonly ltmnuCode?: string;
    readonly serviceLabel?: string;
    readonly submitterUserId?: string;
    readonly decision?:
        | "DISETUJUI"
        | "TERVERIFIKASI"
        | "SELESAI"
        | "PERLU_REVISI"
        | "DITOLAK"
        | "DIPROSES";
    readonly notes?: string;
    readonly actionUrl?: string;
}