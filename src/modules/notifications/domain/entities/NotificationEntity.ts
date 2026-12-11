import type { NotificationMetadata } from "@/modules/notifications/domain/types/NotificationMetadata";
import type { NotificationCode } from "@/modules/notifications/domain/value-objects/NotificationCode";

export type NotificationEventType =
    | "NEW_REGISTRATION"
    | "SUBMISSION_CHANGED"
    | "APPROVAL_CHANGED";

export type NotificationChannel = "WHATSAPP_WEBSOCKET";

export type NotificationDeliveryStatus =
    | "PENDING"
    | "SENT_VIA_WS"
    | "PARTIAL_FAILED"
    | "FAILED";

export type NotificationTargetRole = "SUPER_ADMIN" | "ADMIN_LTMNU";

export interface NotificationEntityProps {
    readonly id: string;
    readonly code: NotificationCode;
    readonly eventType: NotificationEventType;
    readonly channel: NotificationChannel;
    readonly status: NotificationDeliveryStatus;
    readonly targetRoles: readonly NotificationTargetRole[];
    readonly title: string;
    readonly message: string;
    readonly metadata: NotificationMetadata;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    readonly deletedAt?: Date | null;
}

export class NotificationEntity {
    readonly id: string;
    readonly code: NotificationCode;
    readonly eventType: NotificationEventType;
    readonly channel: NotificationChannel;
    readonly status: NotificationDeliveryStatus;
    readonly targetRoles: readonly NotificationTargetRole[];
    readonly title: string;
    readonly message: string;
    readonly metadata: NotificationMetadata;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    readonly deletedAt: Date | null;

    constructor(props: NotificationEntityProps) {
        this.id = props.id;
        this.code = props.code;
        this.eventType = props.eventType;
        this.channel = props.channel;
        this.status = props.status;
        this.targetRoles = props.targetRoles;
        this.title = props.title;
        this.message = props.message;
        this.metadata = props.metadata;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
        this.deletedAt = props.deletedAt ?? null;
    }

    isDeleted(): boolean {
        return this.deletedAt !== null;
    }
}