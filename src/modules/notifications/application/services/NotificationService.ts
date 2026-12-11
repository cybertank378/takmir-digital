import {
    type NotificationEntity,
    type NotificationEventType,
    type NotificationTargetRole,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
    AdminRecipientProviderPort,
    WebSocketWhatsAppGatewayPort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import type {
    NotificationActorMeta,
    NotificationMetadata,
    NotificationTargetMeta,
    WhatsAppDeliveryLog,
} from "@/modules/notifications/domain/types/NotificationMetadata";

const EVENT_HEADINGS: Record<NotificationEventType, string> = {
    NEW_REGISTRATION: "PENDAFTARAN BARU",
    SUBMISSION_CHANGED: "PERUBAHAN PENGAJUAN",
    APPROVAL_CHANGED: "PERUBAHAN PERSETUJUAN",
};

function normalizeIndonesianWhatsAppNumber(raw: string | null | undefined): string | null {
    if (!raw) {
        return null;
    }

    const digits = raw.replace(/\D/g, "");
    if (!digits) {
        return null;
    }

    if (digits.startsWith("62")) {
        return digits.length >= 10 && digits.length <= 16 ? digits : null;
    }

    if (digits.startsWith("0")) {
        const normalized = `62${digits.slice(1)}`;
        return normalized.length >= 10 && normalized.length <= 16 ? normalized : null;
    }

    if (digits.startsWith("8")) {
        const normalized = `62${digits}`;
        return normalized.length >= 10 && normalized.length <= 16 ? normalized : null;
    }

    return null;
}

export interface DispatchNotificationParams {
    readonly notificationId: string;
    readonly code: string;
    readonly eventType: NotificationEventType;
    readonly title: string;
    readonly message: string;
    readonly actor: NotificationActorMeta;
    readonly target: NotificationTargetMeta;
    readonly targetRoles?: readonly NotificationTargetRole[];
}

export class NotificationService {
    private readonly recipientProvider: AdminRecipientProviderPort;
    private readonly wsGateway: WebSocketWhatsAppGatewayPort;

    constructor(
        recipientProvider: AdminRecipientProviderPort,
        wsGateway: WebSocketWhatsAppGatewayPort,
    ) {
        this.recipientProvider = recipientProvider;
        this.wsGateway = wsGateway;
    }

    formatWhatsAppMessage(
        params: DispatchNotificationParams,
        recipientName: string,
        recipientRole: NotificationTargetRole,
        timestampIso: string,
    ): string {
        const heading = EVENT_HEADINGS[params.eventType];
        const roleLabel = recipientRole === "SUPER_ADMIN" ? "Super Admin" : "Admin LTMNU";
        const statusLine = params.target.currentStatus
            ? `• *Status:* ${params.target.previousStatus ? `${params.target.previousStatus} -> ` : ""}${params.target.currentStatus}`
            : null;

        const lines: string[] = [
            "*TakmirDigital • LTMNU Kota Tangerang*",
            `*[${heading}]*`,
            "",
            `Yth. *${recipientName}* (${roleLabel}),`,
            params.message,
            "",
            `• *Peristiwa:* ${params.title}`,
            `• *Entitas:* ${params.target.name}${params.target.code ? ` (${params.target.code})` : ""}`,
            ...(statusLine ? [statusLine] : []),
            `• *Pelaku:* ${params.actor.name}`,
            `• *Waktu:* ${timestampIso}`,
        ];

        return lines.join("\n");
    }

    async sendViaWebSocketToAdmins(params: DispatchNotificationParams): Promise<{
        readonly status: NotificationEntity["status"];
        readonly metadata: NotificationMetadata;
    }> {
        const nowIso = new Date().toISOString();
        const allowedRoles: readonly NotificationTargetRole[] =
            params.targetRoles && params.targetRoles.length > 0
                ? Array.from(
                    new Set(
                        params.targetRoles.filter(
                            (r): r is NotificationTargetRole => r === "SUPER_ADMIN" || r === "ADMIN_LTMNU",
                        ),
                    ),
                )
                : ["SUPER_ADMIN", "ADMIN_LTMNU"];

        const recipients = await this.recipientProvider.listSuperAdminsAndLtmnuAdmins();
        const activeAdmins = recipients.filter(
            (admin) => admin.isActive && allowedRoles.includes(admin.role),
        );

        const validRecipients: {
            readonly recipientId: string;
            readonly name: string;
            readonly role: NotificationTargetRole;
            readonly phone: string;
        }[] = [];
        const invalidPhoneLogs: WhatsAppDeliveryLog[] = [];

        for (const admin of activeAdmins) {
            const normalizedPhone = normalizeIndonesianWhatsAppNumber(admin.whatsappPhone);
            if (!normalizedPhone) {
                invalidPhoneLogs.push({
                    recipientId: admin.id,
                    recipientName: admin.name,
                    recipientRole: admin.role,
                    phone: admin.whatsappPhone ?? "",
                    delivered: false,
                    errorMessage: "Nomor WhatsApp tidak valid atau kosong.",
                    sentAt: nowIso,
                });
                continue;
            }

            validRecipients.push({
                recipientId: admin.id,
                name: admin.name,
                role: admin.role,
                phone: normalizedPhone,
            });
        }

        const formattedText = this.formatWhatsAppMessage(
            params,
            "Super Admin & Admin LTMNU",
            "ADMIN_LTMNU",
            nowIso,
        );

        const baseMetadata: NotificationMetadata = {
            actor: params.actor,
            target: params.target,
            deliveries: [],
            wsEventName: "notification:whatsapp:dispatch",
            wsPublishedAt: nowIso,
        };

        const wsGatewayLogs =
            validRecipients.length > 0
                ? await this.wsGateway.emitWhatsAppNotificationViaWebSocket({
                    event: "notification:whatsapp:dispatch",
                    notificationId: params.notificationId,
                    code: params.code,
                    eventType: params.eventType,
                    targetRoles: allowedRoles,
                    title: params.title,
                    message: params.message,
                    formattedWhatsAppText: formattedText,
                    recipients: validRecipients,
                    metadata: baseMetadata,
                    timestamp: nowIso,
                })
                : [];

        const allDeliveries: WhatsAppDeliveryLog[] = [...wsGatewayLogs, ...invalidPhoneLogs];
        const deliveredCount = allDeliveries.filter((entry) => entry.delivered).length;

        let status: NotificationEntity["status"] = "SENT_VIA_WS";
        if (allDeliveries.length === 0 || deliveredCount === 0) {
            status = "FAILED";
        } else if (deliveredCount < allDeliveries.length) {
            status = "PARTIAL_FAILED";
        }

        return {
            status,
            metadata: {
                ...baseMetadata,
                deliveries: allDeliveries,
            },
        };
    }
}