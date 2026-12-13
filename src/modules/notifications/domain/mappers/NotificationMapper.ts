import type { NotificationCategory } from "@/libs/enums";
import type {
    NotificationResponseDTO,
    NotificationSpecType,
    PaginatedNotificationsResponseDTO,
} from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";

export function mapCategoryToSpecType(
    category: NotificationCategory,
): NotificationSpecType {
    switch (category) {
        case "BRANDING":
            return "qr_code";
        case "PUBLICATION":
            return "publikasi";
        case "VERIFICATION":
            return "verifikasi";
        case "ACCOUNT":
            return "akun";
        default:
            return "sistem";
    }
}

export function toNotificationResponseDTO(
    entity: NotificationEntity,
): NotificationResponseDTO {
    const { props } = entity;
    return {
        id: props.id,
        userId: props.userId,
        roleTarget: props.roleTarget ?? null,
        mosqueId: props.mosqueId,
        referenceId: props.referenceId ?? props.metadata?.referenceId ?? null,
        category: props.category,
        type: mapCategoryToSpecType(props.category),
        channel: props.channel,
        stateCode: props.stateCode,
        title: props.title,
        message: props.message,
        isRead: props.isRead,
        readAt: props.readAt ? props.readAt.toISOString() : null,
        waStatus: props.waStatus,
        waMessageId: props.waMessageId,
        waError: props.waError,
        waAttempts: props.waAttempts ?? 0,
        waNextRetryAt: props.waNextRetryAt ? props.waNextRetryAt.toISOString() : null,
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