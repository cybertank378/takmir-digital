import type {
    NotificationResponseDTO,
    PaginatedNotificationsResponseDTO,
} from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";

export function toNotificationResponseDTO(
    entity: NotificationEntity,
): NotificationResponseDTO {
    const { props } = entity;
    return {
        id: props.id,
        userId: props.userId,
        mosqueId: props.mosqueId,
        category: props.category,
        channel: props.channel,
        stateCode: props.stateCode,
        title: props.title,
        message: props.message,
        isRead: props.isRead,
        readAt: props.readAt ? props.readAt.toISOString() : null,
        waStatus: props.waStatus,
        waMessageId: props.waMessageId,
        waError: props.waError,
        metadata: props.metadata,
        createdAt: props.createdAt.toISOString(),
        updatedAt: props.updatedAt.toISOString(),
    };
}

export function toPaginatedNotificationsResponseDTO(params: {
    readonly items: readonly NotificationEntity[];
    readonly total: number;
    readonly unreadCount: number;
    readonly page: number;
    readonly limit: number;
}): PaginatedNotificationsResponseDTO {
    const totalPages = params.limit > 0 ? Math.ceil(params.total / params.limit) : 0;

    return {
        items: params.items.map(toNotificationResponseDTO),
        total: params.total,
        unreadCount: params.unreadCount,
        page: params.page,
        limit: params.limit,
        totalPages,
    };
}