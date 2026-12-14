import type {
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    UserRole,
} from "@/libs/enums";

export interface NotificationFilter {
    readonly userId?: string;
    readonly roleTarget?: UserRole;
    readonly mosqueId?: string;
    readonly referenceId?: string;
    readonly category?: NotificationCategory;
    readonly channel?: NotificationChannel;
    readonly isRead?: boolean;
    readonly waStatus?: NotificationDeliveryStatus;
    readonly stateCode?: string;
    readonly includeDeleted?: boolean;
    readonly search?: string;
}