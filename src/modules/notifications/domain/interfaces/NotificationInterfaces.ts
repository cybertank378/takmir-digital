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