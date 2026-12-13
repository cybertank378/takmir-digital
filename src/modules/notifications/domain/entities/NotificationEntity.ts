import type {
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    UserRole,
} from "@/libs/enums";
import type { NotificationMetadata } from "@/modules/notifications/domain/types/NotificationMetadata";

export interface NotificationEntityProps {
    readonly id: string;
    readonly userId: string;
    readonly roleTarget?: UserRole | null;
    readonly mosqueId: string | null;
    readonly referenceId?: string | null;
    readonly category: NotificationCategory;
    readonly channel: NotificationChannel;
    readonly stateCode: string;
    readonly title: string;
    readonly message: string;
    readonly isRead: boolean;
    readonly readAt: Date | null;
    readonly waStatus: NotificationDeliveryStatus;
    readonly waMessageId: string | null;
    readonly waError: string | null;
    readonly waAttempts?: number;
    readonly waNextRetryAt?: Date | null;
    readonly metadata: NotificationMetadata | null;
    readonly deletedAt: Date | null;
    readonly createdAt: Date;
    readonly updatedAt: Date;
}

export class NotificationEntity {
    constructor(public readonly props: NotificationEntityProps) { }

    get id(): string {
        return this.props.id;
    }

    get isUnread(): boolean {
        return !this.props.isRead && this.props.deletedAt === null;
    }

    get isDeleted(): boolean {
        return this.props.deletedAt !== null;
    }

    markAsRead(now: Date = new Date()): NotificationEntity {
        if (this.props.isRead) return this;
        return new NotificationEntity({
            ...this.props,
            isRead: true,
            readAt: now,
            updatedAt: now,
        });
    }

    markWhatsAppSent(messageId: string, now: Date = new Date()): NotificationEntity {
        return new NotificationEntity({
            ...this.props,
            waStatus: "SENT",
            waMessageId: messageId,
            waError: null,
            updatedAt: now,
        });
    }

    markWhatsAppFailed(errorMessage: string, now: Date = new Date()): NotificationEntity {
        return new NotificationEntity({
            ...this.props,
            waStatus: "FAILED",
            waError: errorMessage,
            updatedAt: now,
        });
    }

    markWhatsAppSkipped(reason: string, now: Date = new Date()): NotificationEntity {
        return new NotificationEntity({
            ...this.props,
            waStatus: "SKIPPED",
            waMessageId: null,
            waError: reason,
            updatedAt: now,
        });
    }

    softDelete(now: Date = new Date()): NotificationEntity {
        if (this.props.deletedAt !== null) return this;
        return new NotificationEntity({
            ...this.props,
            deletedAt: now,
            updatedAt: now,
        });
    }

    restore(now: Date = new Date()): NotificationEntity {
        if (this.props.deletedAt === null) return this;
        return new NotificationEntity({
            ...this.props,
            deletedAt: null,
            updatedAt: now,
        });
    }
}