// src/modules/notifications/domain/interfaces/NotificationInterfaces.ts
import type { NormalizedNotificationQuery } from "@/modules/notifications/domain/builders/NotificationQueryBuilder";
import type {
    NotificationEntity,
    NotificationEventType,
    NotificationTargetRole,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
    NotificationMetadata,
    WhatsAppDeliveryLog,
} from "@/modules/notifications/domain/types/NotificationMetadata";

export interface AdminWhatsAppRecipient {
    readonly id: string;
    readonly name: string;
    readonly role: NotificationTargetRole;
    readonly whatsappPhone: string | null;
    readonly isActive: boolean;
}

export interface NotificationRepositoryPort {
    save(entity: NotificationEntity): Promise<NotificationEntity>;
    update(
        id: string,
        patch: {
            readonly title?: string;
            readonly message?: string;
            readonly status?: NotificationEntity["status"];
            readonly metadata?: NotificationMetadata;
        },
    ): Promise<NotificationEntity | null>;
    findById(id: string, includeDeleted?: boolean): Promise<NotificationEntity | null>;
    paginate(
        query: NormalizedNotificationQuery,
    ): Promise<{ readonly items: readonly NotificationEntity[]; readonly total: number }>;
    softDelete(id: string): Promise<boolean>;
    restore(id: string): Promise<boolean>;
}

export interface AdminRecipientProviderPort {
    listSuperAdminsAndLtmnuAdmins(): Promise<readonly AdminWhatsAppRecipient[]>;
}

export interface WebSocketWhatsAppBroadcastPayload {
    readonly event: "notification:whatsapp:dispatch";
    readonly notificationId: string;
    readonly code: string;
    readonly eventType: NotificationEventType;
    readonly targetRoles: readonly NotificationTargetRole[];
    readonly title: string;
    readonly message: string;
    readonly formattedWhatsAppText: string;
    readonly recipients: readonly {
        readonly recipientId: string;
        readonly name: string;
        readonly role: NotificationTargetRole;
        readonly phone: string;
    }[];
    readonly metadata: NotificationMetadata;
    readonly timestamp: string;
}

export interface WebSocketWhatsAppGatewayPort {
    emitWhatsAppNotificationViaWebSocket(
        payload: WebSocketWhatsAppBroadcastPayload,
    ): Promise<readonly WhatsAppDeliveryLog[]>;
}