import type { NotificationDeliveryStatus } from "@/libs/enums";
import type { SendWorkflowStatusBlastRequestDTO } from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type {
    WorkflowBlastDeliveryItemDTO,
    WorkflowStatusBlastResponseDTO,
} from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type {
    NotificationRecipientRecord,
    NotificationRepositoryPort,
    NotificationResult,
    WhatsAppGatewayPort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { canSendWorkflowBlast } from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";
import { NotificationPhoneNumber } from "@/modules/notifications/domain/value-objects/NotificationPhoneNumber";

export interface SendWorkflowStatusBlastOptions {
    /** Jeda antar pengiriman WhatsApp dalam milidetik (disarankan 1500-3000 untuk WAHA) */
    readonly delayMs?: number;
    /** Fungsi sleep injectable agar unit test tetap instan */
    readonly sleepFn?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number): Promise<void> =>
    new Promise((resolve) => {
        setTimeout(resolve, ms);
    });

function resolveStateCode(request: SendWorkflowStatusBlastRequestDTO): string {
    return (
        request.verificationStatus ??
        request.publicationStatus ??
        request.papanisasiStatus ??
        request.accountStatus ??
        request.brandingStatus ??
        "SYSTEM_UPDATE"
    );
}

const CATEGORY_LABELS: Readonly<Record<string, string>> = {
    VERIFICATION: "Verifikasi Masjid",
    PUBLICATION: "Publikasi Masjid",
    ACCOUNT: "Akun Pengurus",
    BRANDING: "Pengajuan QR/Plang",
    SYSTEM: "Sistem TakmirDigital",
};

const STATE_LABELS: Readonly<Record<string, string>> = {
    DIAJUKAN: "Diajukan",
    DALAM_PEMERIKSAAN: "Dalam Pemeriksaan",
    DIREKOMENDASIKAN: "Direkomendasikan ke Super Admin",
    TERVERIFIKASI: "Terverifikasi",
    PERLU_REVISI: "Perlu Perbaikan",
    MENUNGGU_PERSETUJUAN: "Menunggu Persetujuan",
    DISETUJUI: "Disetujui",
    DITOLAK: "Ditolak",
    MENUNGGU_VERIFIKASI_EMAIL: "Menunggu Verifikasi Email",
    AKTIF: "Aktif",
    NONAKTIF: "Nonaktif",
    DIPROSES: "Sedang Diproses",
    SELESAI: "Selesai",
    SYSTEM_UPDATE: "Pembaruan Sistem",
};

function buildNotificationCopy(
    request: SendWorkflowStatusBlastRequestDTO,
    stateCode: string,
): { readonly title: string; readonly message: string } {
    const categoryLabel = CATEGORY_LABELS[request.category] ?? request.category;
    const stateLabel = STATE_LABELS[stateCode] ?? stateCode;
    const mosqueLabel = request.mosqueName?.trim() || "Masjid Anda";
    const codeSuffix = request.ltmnuCode ? ` (${request.ltmnuCode})` : "";
    const notesSuffix = request.notes?.trim()
        ? `\nCatatan: ${request.notes.trim()}`
        : "";

    const title = `[${categoryLabel}] ${stateLabel} - ${mosqueLabel}`;
    const message = `Status ${categoryLabel.toLowerCase()} untuk ${mosqueLabel}${codeSuffix} kini diperbarui menjadi ${stateLabel}.${notesSuffix}`;

    return { title, message };
}

export class SendWorkflowStatusBlastUseCase {
    private readonly delayMs: number;
    private readonly sleepFn: (ms: number) => Promise<void>;

    constructor(
        private readonly repository: NotificationRepositoryPort,
        private readonly whatsAppGateway: WhatsAppGatewayPort,
        options: SendWorkflowStatusBlastOptions = {},
    ) {
        this.delayMs = Math.max(0, Math.floor(options.delayMs ?? 0));
        this.sleepFn = options.sleepFn ?? defaultSleep;
    }

    async execute(
        request: SendWorkflowStatusBlastRequestDTO,
    ): Promise<NotificationResult<WorkflowStatusBlastResponseDTO>> {
        if (!request.isSystemDispatch && !canSendWorkflowBlast(request.actorRole)) {
            return {
                ok: false,
                error: {
                    code: "FORBIDDEN",
                    message: "Anda tidak memiliki izin untuk mengirim notifikasi blast.",
                },
            };
        }

        const stateCode = resolveStateCode(request);
        const { title, message } = buildNotificationCopy(request, stateCode);

        const recipientMap = new Map<string, NotificationRecipientRecord>();
        const hasTargetUserIds =
            Array.isArray(request.targetUserIds) && request.targetUserIds.length > 0;
        const hasTargetRoles =
            Array.isArray(request.targetRoles) && request.targetRoles.length > 0;

        if (hasTargetUserIds && request.targetUserIds) {
            const byIds = await this.repository.findRecipientsByIds(
                request.targetUserIds,
            );
            for (const recipient of byIds) {
                recipientMap.set(recipient.id, recipient);
            }
        }

        if (hasTargetRoles && request.targetRoles) {
            const byRoles = await this.repository.findRecipientsByRoles({
                roles: request.targetRoles,
                mosqueId: request.mosqueId,
            });
            for (const recipient of byRoles) {
                recipientMap.set(recipient.id, recipient);
            }
        }

        if (!hasTargetUserIds && !hasTargetRoles) {
            const byDefaultRoles = await this.repository.findRecipientsByRoles({
                roles: ["PENGURUS_MASJID"],
                mosqueId: request.mosqueId,
            });
            for (const recipient of byDefaultRoles) {
                recipientMap.set(recipient.id, recipient);
            }
        }

        const recipients = Array.from(recipientMap.values());

        const deliveries: WorkflowBlastDeliveryItemDTO[] = [];
        let waSentCount = 0;
        let waFailedCount = 0;
        let waSkippedCount = 0;
        let waAttemptCount = 0;

        for (const recipient of recipients) {
            const initialWaStatus: NotificationDeliveryStatus =
                request.channel === "IN_APP" ? "SKIPPED" : "PENDING";

            const created = await this.repository.create({
                userId: recipient.id,
                mosqueId: request.mosqueId ?? null,
                category: request.category,
                channel: request.channel,
                stateCode,
                title,
                message,
                waStatus: initialWaStatus,
                metadata: {
                    mosqueName: request.mosqueName,
                    ltmnuCode: request.ltmnuCode,
                    verificationStatus: request.verificationStatus,
                    publicationStatus: request.publicationStatus,
                    papanisasiStatus: request.papanisasiStatus,
                    accountStatus: request.accountStatus,
                    brandingStatus: request.brandingStatus,
                    actionUrl: request.actionUrl,
                    notes: request.notes,
                    triggeredByUserId: request.actorId,
                },
            });

            if (request.channel === "IN_APP") {
                waSkippedCount += 1;
                deliveries.push({
                    userId: recipient.id,
                    name: recipient.name,
                    role: recipient.role,
                    phone: recipient.phone,
                    notificationId: created.id,
                    waStatus: "SKIPPED",
                });
                continue;
            }

            const normalizedPhone = recipient.phone
                ? NotificationPhoneNumber.create(recipient.phone)
                : null;

            if (!normalizedPhone) {
                const skipReason = "Nomor WhatsApp tidak valid atau belum terdaftar.";
                await this.repository.update(created.id, {
                    waStatus: "SKIPPED",
                    waMessageId: null,
                    waError: skipReason,
                });
                waSkippedCount += 1;
                deliveries.push({
                    userId: recipient.id,
                    name: recipient.name,
                    role: recipient.role,
                    phone: recipient.phone,
                    notificationId: created.id,
                    waStatus: "SKIPPED",
                    waError: skipReason,
                });
                continue;
            }

            // Terapkan jeda hanya di antara pengiriman WA (penerima ke-2, ke-3, dst.)
            if (waAttemptCount > 0 && this.delayMs > 0) {
                await this.sleepFn(this.delayMs);
            }
            waAttemptCount += 1;

            const waBody = `*${title}*\n\nAssalamu'alaikum ${recipient.name},\n${message}`;
            const sendResult = await this.whatsAppGateway.sendTextMessage({
                to: normalizedPhone.value,
                body: waBody,
            });

            if (sendResult.ok) {
                await this.repository.update(created.id, {
                    waStatus: "SENT",
                    waMessageId: sendResult.messageId,
                    waError: null,
                });
                waSentCount += 1;
                deliveries.push({
                    userId: recipient.id,
                    name: recipient.name,
                    role: recipient.role,
                    phone: normalizedPhone.value,
                    notificationId: created.id,
                    waStatus: "SENT",
                    waMessageId: sendResult.messageId,
                });
            } else {
                await this.repository.update(created.id, {
                    waStatus: "FAILED",
                    waMessageId: null,
                    waError: sendResult.error,
                });
                waFailedCount += 1;
                deliveries.push({
                    userId: recipient.id,
                    name: recipient.name,
                    role: recipient.role,
                    phone: normalizedPhone.value,
                    notificationId: created.id,
                    waStatus: "FAILED",
                    waError: sendResult.error,
                });
            }
        }

        return {
            ok: true,
            value: {
                stateCode,
                totalRecipients: recipients.length,
                inAppCreatedCount: recipients.length,
                waSentCount,
                waFailedCount,
                waSkippedCount,
                deliveries,
            },
        };
    }
}