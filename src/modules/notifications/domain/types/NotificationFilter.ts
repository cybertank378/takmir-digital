// src/modules/notifications/domain/types/NotificationFilter.ts
import type {
    NotificationChannel,
    NotificationDeliveryStatus,
    NotificationEventType,
    NotificationTargetRole,
} from "@/modules/notifications/domain/entities/NotificationEntity";

export interface NotificationFilter {
    readonly search?: string;
    readonly eventType?: NotificationEventType;
    readonly channel?: NotificationChannel;
    readonly status?: NotificationDeliveryStatus;
    readonly targetRole?: NotificationTargetRole;
    readonly mosqueId?: string;
    readonly includeDeleted?: boolean;
}