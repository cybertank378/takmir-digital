// src/modules/notifications/domain/dto/NotificationRequestDTO.ts
import type {
    NotificationDeliveryStatus,
    NotificationEventType,
    NotificationTargetRole,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
    NotificationActorMeta,
    NotificationTargetMeta,
} from "@/modules/notifications/domain/types/NotificationMetadata";

export interface CreateNotificationRequestDTO {
    readonly code?: string;
    readonly eventType: NotificationEventType;
    readonly title: string;
    readonly message: string;
    readonly actor: NotificationActorMeta;
    readonly target: NotificationTargetMeta;
    readonly targetRoles?: readonly NotificationTargetRole[];
}

export interface UpdateNotificationRequestDTO {
    readonly title?: string;
    readonly message?: string;
    readonly status?: NotificationDeliveryStatus;
}

export interface PaginateNotificationsQueryDTO {
    readonly page?: number;
    readonly pageSize?: number;
    readonly search?: string;
    readonly eventType?: NotificationEventType;
    readonly status?: NotificationDeliveryStatus;
    readonly targetRole?: NotificationTargetRole;
    readonly mosqueId?: string;
    readonly includeDeleted?: boolean;
}