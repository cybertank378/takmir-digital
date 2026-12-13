import { NotificationCategory, UserRole } from "@/libs/enums";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export const NOTIFICATIONS_UPDATED_EVENT = "notifications:updated";

export function notifyNotificationsChanged(): void {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
    }
}

export function formatRelativeNotificationTime(isoDate: string): string {
    const timestamp = Date.parse(isoDate);
    if (Number.isNaN(timestamp)) return "-";

    const diffMinutes = Math.floor(Math.max(0, Date.now() - timestamp) / 60_000);
    if (diffMinutes < 1) return "Baru saja";
    if (diffMinutes < 60) return `${diffMinutes} mnt lalu`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} jam lalu`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} hari lalu`;

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(timestamp));
}

export function resolveNotificationTargetHref(
    notification: NotificationResponseDTO,
    role: DomainUserRole,
): string {
    if (role === UserRole.PENGURUS_MASJID) {
        if (notification.category === NotificationCategory.BRANDING) {
            return "/dashboard/facilities";
        }
        if (notification.category === NotificationCategory.ACCOUNT) {
            return "/dashboard";
        }
        return "/dashboard/profile";
    }

    if (role === UserRole.ADMIN_LTMNU) {
        if (notification.category === NotificationCategory.PUBLICATION) {
            return "/dashboard/publications";
        }
        if (notification.category === NotificationCategory.BRANDING) {
            return "/dashboard/facilities";
        }
        return "/dashboard/verifications";
    }

    if (notification.category === NotificationCategory.ACCOUNT) {
        return "/dashboard/verifications";
    }
    if (notification.category === NotificationCategory.PUBLICATION) {
        return "/dashboard/publications";
    }
    if (notification.category === NotificationCategory.BRANDING) {
        return "/dashboard/facilities";
    }
    return "/dashboard/approvals";
}