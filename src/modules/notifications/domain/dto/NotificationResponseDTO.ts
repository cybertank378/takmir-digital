import type {
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    UserRole,
} from "@prisma/client";
import type {
    NotificationMetadata,
    NotificationWorkflowPhase,
} from "@/modules/notifications/domain/types/NotificationMetadata";

export type NotificationSpecType =
    | "qr_code"
    | "publikasi"
    | "verifikasi"
    | "akun"
    | "sistem";

export interface NotificationResponseDTO {
    readonly id: string;
    readonly userId: string;
    readonly roleTarget: UserRole | null;
    readonly mosqueId: string | null;
    readonly referenceId: string | null;
    readonly category: NotificationCategory;
    readonly type: NotificationSpecType;
    readonly channel: NotificationChannel;
    readonly stateCode: string;
    readonly title: string;
    readonly message: string;
    readonly isRead: boolean;
    readonly readAt: string | null;
    readonly waStatus: NotificationDeliveryStatus;
    readonly waMessageId: string | null;
    readonly waError: string | null;
    readonly waAttempts: number;
    readonly waNextRetryAt: string | null;
    readonly metadata: NotificationMetadata | null;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface PaginatedNotificationsResponseDTO {
    readonly items: readonly NotificationResponseDTO[];
    readonly total: number;
    readonly unreadCount: number;
    readonly page: number;
    readonly limit: number;
    readonly totalPages: number;
}

export interface WorkflowBlastDeliveryItemDTO {
    readonly userId: string;
    readonly name: string;
    readonly role: UserRole;
    readonly phone: string | null;
    readonly notificationId: string;
    readonly waStatus: NotificationDeliveryStatus;
    readonly waMessageId?: string;
    readonly waError?: string;
}

export interface WorkflowStatusBlastResponseDTO {
    readonly stateCode: string;
    readonly totalRecipients: number;
    readonly inAppCreatedCount: number;
    readonly waSentCount: number;
    readonly waFailedCount: number;
    readonly waSkippedCount: number;
    readonly waQueuedCount?: number;
    readonly deliveries: readonly WorkflowBlastDeliveryItemDTO[];
}

export interface WorkflowPhaseDispatchSummaryDTO {
    readonly phase: NotificationWorkflowPhase;
    readonly referenceId: string | null;
    readonly targets: readonly {
        readonly roleTarget: UserRole;
        readonly stateCode: string;
        readonly totalRecipients: number;
        readonly inAppCreatedCount: number;
        readonly waQueuedCount: number;
        readonly waSentCount: number;
        readonly waSkippedCount: number;
        readonly waFailedCount: number;
    }[];
}

export interface WhatsAppQueueDrainSummaryDTO {
    readonly processedCount: number;
    readonly sentCount: number;
    readonly retriedCount: number;
    readonly failedCount: number;
    readonly skippedCount: number;
    readonly remainingQueuedCount: number;
}