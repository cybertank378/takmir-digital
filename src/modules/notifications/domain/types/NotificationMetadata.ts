// src/modules/notifications/domain/types/NotificationMetadata.ts
import type { NotificationTargetRole } from "@/modules/notifications/domain/entities/NotificationEntity";

export interface NotificationActorMeta {
    readonly id?: string;
    readonly name: string;
    readonly role?: string;
}

export interface NotificationTargetMeta {
    readonly kind: "REGISTRATION" | "SUBMISSION" | "APPROVAL";
    readonly id: string;
    readonly mosqueId?: string | null;
    readonly code?: string | null;
    readonly name: string;
    readonly previousStatus?: string | null;
    readonly currentStatus?: string | null;
}

export interface WhatsAppDeliveryLog {
    readonly recipientId: string;
    readonly recipientName: string;
    readonly recipientRole: NotificationTargetRole;
    readonly phone: string;
    readonly delivered: boolean;
    readonly providerMessageId?: string;
    readonly errorMessage?: string;
    readonly sentAt: string;
}

export interface NotificationMetadata {
    readonly actor: NotificationActorMeta;
    readonly target: NotificationTargetMeta;
    readonly deliveries: readonly WhatsAppDeliveryLog[];
    readonly wsEventName: "notification:whatsapp:dispatch";
    readonly wsPublishedAt?: string;
}