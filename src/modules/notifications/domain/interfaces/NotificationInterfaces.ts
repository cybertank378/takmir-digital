import type { UserRole } from "@/libs/enums";
import type {
    CreateNotificationRequestDTO,
    PaginateNotificationsRequestDTO,
    UpdateNotificationRequestDTO,
} from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";

export interface NotificationRecipientRecord {
    readonly id: string;
    readonly name: string;
    readonly phone: string | null;
    readonly role: UserRole;
}

export interface PaginatedNotificationEntities {
    readonly items: readonly NotificationEntity[];
    readonly total: number;
    readonly unreadCount: number;
}

export interface PendingWhatsAppDeliveryRecord {
    readonly notificationId: string;
    readonly userId: string;
    readonly recipientName: string;
    readonly recipientPhone: string | null;
    readonly title: string;
    readonly message: string;
    readonly waAttempts: number;
}

export interface NotificationRepositoryPort {
    create(data: CreateNotificationRequestDTO): Promise<NotificationEntity>;
    findById(id: string): Promise<NotificationEntity | null>;
    paginate(params: PaginateNotificationsRequestDTO): Promise<PaginatedNotificationEntities>;
    update(id: string, data: UpdateNotificationRequestDTO): Promise<NotificationEntity>;
    markAllAsRead(userId: string): Promise<number>;
    softDelete(id: string): Promise<void>;
    restore(id: string): Promise<NotificationEntity>;
    findRecipientsByRoles(params: {
        readonly roles: readonly UserRole[];
        readonly mosqueId?: string;
    }): Promise<readonly NotificationRecipientRecord[]>;
    findRecipientsByIds(
        userIds: readonly string[],
    ): Promise<readonly NotificationRecipientRecord[]>;
    findPendingWhatsAppDeliveries?(params: {
        readonly limit: number;
        readonly maxAttempts: number;
        readonly now?: Date;
    }): Promise<readonly PendingWhatsAppDeliveryRecord[]>;
}

export interface WhatsAppTextMessageInput {
    readonly to: string;
    readonly body: string;
}

export type WhatsAppSendResult =
    | { readonly ok: true; readonly messageId: string }
    | { readonly ok: false; readonly error: string };

export interface WhatsAppGatewayPort {
    sendTextMessage(input: WhatsAppTextMessageInput): Promise<WhatsAppSendResult>;
}

export interface WhatsAppQueueJob {
    readonly notificationId: string;
    readonly to: string;
    readonly body: string;
    readonly attempt?: number;
}

export interface WhatsAppQueueDrainSummary {
    readonly processedCount: number;
    readonly sentCount: number;
    readonly retriedCount: number;
    readonly failedCount: number;
    readonly skippedCount: number;
    readonly remainingQueuedCount: number;
}

export interface WhatsAppQueueStats {
    readonly queuedCount: number;
    readonly isProcessing: boolean;
    readonly maxAttempts: number;
    readonly delayMs: number;
    readonly retryBaseDelayMs: number;
}

export interface WhatsAppQueuePort {
    enqueue(jobs: readonly WhatsAppQueueJob[]): void;
    drainDueJobs(limit?: number): Promise<WhatsAppQueueDrainSummary>;
    getStats(): WhatsAppQueueStats;
}

export type NotificationDomainErrorCode =
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "VALIDATION_ERROR"
    | "GATEWAY_ERROR";

export interface NotificationDomainError {
    readonly code: NotificationDomainErrorCode;
    readonly message: string;
}

export type NotificationResult<T> =
    | { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: NotificationDomainError };