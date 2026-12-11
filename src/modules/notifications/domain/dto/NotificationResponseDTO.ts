// src/modules/notifications/domain/dto/NotificationResponseDTO.ts
import type {
    NotificationChannel,
    NotificationDeliveryStatus,
    NotificationEventType,
    NotificationTargetRole,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import type { NotificationMetadata } from "@/modules/notifications/domain/types/NotificationMetadata";

export interface NotificationResponseDTO {
    readonly id: string;
    readonly code: string;
    readonly eventType: NotificationEventType;
    readonly channel: NotificationChannel;
    readonly status: NotificationDeliveryStatus;
    readonly targetRoles: readonly NotificationTargetRole[];
    readonly title: string;
    readonly message: string;
    readonly metadata: NotificationMetadata;
    readonly createdAt: string;
    readonly updatedAt: string;
    readonly deletedAt: string | null;
}

export interface PaginatedNotificationsResponseDTO {
    readonly items: readonly NotificationResponseDTO[];
    readonly total: number;
    readonly page: number;
    readonly pageSize: number;
    readonly totalPages: number;
}