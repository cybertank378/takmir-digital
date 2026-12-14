import { APP_ROUTES } from "@/libs/Constants";
import {
    AccountStatus,
    BrandingRequestStatus,
    NotificationCategory,
    NotificationChannel,
    PapanisasiStatus,
    PublicationStatus,
    UserRole,
    VerificationStatus,
} from "@/libs/enums";
import type { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import type {
    NotificationSpecServiceType,
    SendWorkflowStatusBlastRequestDTO,
    TriggerWorkflowPhaseEventRequestDTO,
} from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { WorkflowPhaseDispatchSummaryDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type { NotificationWorkflowPhase } from "@/modules/notifications/domain/types/NotificationMetadata";

export interface WorkflowActor {
    readonly userId: string;
    readonly role: UserRole;
}

export interface WorkflowTransitionPayload {
    readonly actor: WorkflowActor;
    readonly category: NotificationCategory;
    readonly mosqueId?: string;
    readonly referenceId?: string;
    readonly mosqueName?: string;
    readonly ltmnuCode?: string;
    readonly serviceLabel?: string;
    readonly verificationStatus?: VerificationStatus;
    readonly publicationStatus?: PublicationStatus;
    readonly papanisasiStatus?: PapanisasiStatus;
    readonly accountStatus?: AccountStatus;
    readonly brandingStatus?: BrandingRequestStatus;
    readonly actionUrl?: string;
    readonly targetRoles?: readonly UserRole[];
    readonly targetUserIds?: readonly string[];
    readonly notes?: string;
}

export interface WorkflowPhasePayload extends WorkflowTransitionPayload {
    readonly submitterUserId?: string;
    readonly mosqueManagerUserId?: string;
    readonly escalatedByAdminId?: string;
    readonly adminActionUrl?: string;
    readonly superAdminActionUrl?: string;
    readonly mosqueActionUrl?: string;
    readonly notifyMosqueWaiting?: boolean;
    readonly mosqueWaitingMessage?: string;
}

export interface WorkflowNotificationPort {
    notifySubmission(payload: WorkflowTransitionPayload): Promise<void>;
    notifyApproval(payload: WorkflowTransitionPayload): Promise<void>;
    notifyRejection(payload: WorkflowTransitionPayload): Promise<void>;
    notifyPhase1Submission?(
        payload: WorkflowPhasePayload,
    ): Promise<WorkflowPhaseDispatchSummaryDTO>;
    notifyPhase2Escalation?(
        payload: WorkflowPhasePayload,
    ): Promise<WorkflowPhaseDispatchSummaryDTO>;
    notifyPhase3Decision?(
        payload: WorkflowPhasePayload,
    ): Promise<WorkflowPhaseDispatchSummaryDTO>;
    triggerPhaseEvent?(
        actor: WorkflowActor,
        dto: TriggerWorkflowPhaseEventRequestDTO,
    ): Promise<WorkflowPhaseDispatchSummaryDTO>;
}

const ADMIN_REVIEWER_ROLES: readonly UserRole[] = [
    UserRole.ADMIN_LTMNU,
    UserRole.SUPER_ADMIN,
];

const MOSQUE_MANAGER_ROLES: readonly UserRole[] = [UserRole.PENGURUS_MASJID];

const DEFAULT_SERVICE_LABELS: Readonly<Record<NotificationCategory, string>> = {
    [NotificationCategory.VERIFICATION]: "Verifikasi Masjid",
    [NotificationCategory.PUBLICATION]: "Publikasi Masjid",
    [NotificationCategory.BRANDING]: "Pengajuan QR-Code / Plang",
    [NotificationCategory.ACCOUNT]: "Pendaftaran Akun Pengurus",
    [NotificationCategory.SYSTEM]: "Layanan TakmirDigital",
};

const DECISION_STATE_LABELS: Readonly<Record<string, string>> = {
    TERVERIFIKASI: "Disetujui (Terverifikasi)",
    DISETUJUI: "Disetujui",
    SELESAI: "Selesai / Disetujui",
    PERLU_REVISI: "Perlu Revisi",
    DITOLAK: "Ditolak",
    DIPROSES: "Sedang Diproses",
};

function resolveServiceLabel(payload: WorkflowTransitionPayload): string {
    return (
        payload.serviceLabel?.trim() ||
        DEFAULT_SERVICE_LABELS[payload.category] ||
        "Pengajuan Layanan"
    );
}

function resolveMosqueDisplay(payload: WorkflowTransitionPayload): string {
    const name = payload.mosqueName?.trim() || "Masjid Anda";
    const code = payload.ltmnuCode?.trim();
    return code ? `${name} (${code})` : name;
}

function resolveDecisionLabel(payload: WorkflowTransitionPayload): string {
    const rawState =
        payload.verificationStatus ??
        payload.publicationStatus ??
        payload.papanisasiStatus ??
        payload.brandingStatus ??
        payload.accountStatus ??
        "DISETUJUI";
    return DECISION_STATE_LABELS[rawState] ?? rawState;
}

function resolveAdminActionUrl(payload: WorkflowPhasePayload): string {
    if (payload.adminActionUrl?.trim()) return payload.adminActionUrl.trim();
    if (payload.actionUrl?.trim()) return payload.actionUrl.trim();

    switch (payload.category) {
        case NotificationCategory.VERIFICATION:
        case NotificationCategory.ACCOUNT:
            return APP_ROUTES.DASHBOARD_VERIFICATIONS;
        case NotificationCategory.PUBLICATION:
            return APP_ROUTES.DASHBOARD_PUBLICATION_REQUEST;
        case NotificationCategory.BRANDING:
            return payload.papanisasiStatus
                ? APP_ROUTES.DASHBOARD_PAPANISASI
                : payload.mosqueId
                  ? APP_ROUTES.dashboardMosqueDetail(payload.mosqueId)
                  : APP_ROUTES.DASHBOARD_MOSQUES;
        default:
            return APP_ROUTES.DASHBOARD_NOTIFICATIONS;
    }
}

function resolveSuperAdminActionUrl(payload: WorkflowPhasePayload): string {
    if (payload.superAdminActionUrl?.trim()) return payload.superAdminActionUrl.trim();
    if (payload.actionUrl?.trim()) return payload.actionUrl.trim();

    switch (payload.category) {
        case NotificationCategory.VERIFICATION:
            return APP_ROUTES.DASHBOARD_APPROVALS;
        case NotificationCategory.PUBLICATION:
            return APP_ROUTES.DASHBOARD_PUBLICATIONS;
        case NotificationCategory.BRANDING:
            return payload.papanisasiStatus
                ? APP_ROUTES.DASHBOARD_PAPANISASI
                : payload.mosqueId
                  ? APP_ROUTES.dashboardMosqueDetail(payload.mosqueId)
                  : APP_ROUTES.DASHBOARD_MOSQUES;
        case NotificationCategory.ACCOUNT:
            return APP_ROUTES.DASHBOARD_VERIFICATIONS;
        default:
            return APP_ROUTES.DASHBOARD_NOTIFICATIONS;
    }
}

function resolveMosqueActionUrl(payload: WorkflowPhasePayload): string {
    if (payload.mosqueActionUrl?.trim()) return payload.mosqueActionUrl.trim();
    if (payload.category === NotificationCategory.BRANDING) {
        return APP_ROUTES.DASHBOARD_FACILITIES;
    }
    if (payload.category === NotificationCategory.ACCOUNT) {
        return APP_ROUTES.DASHBOARD;
    }
    return APP_ROUTES.DASHBOARD_PROFILE;
}

function mapSpecTypeToCategoryAndLabel(type: NotificationSpecServiceType): {
    readonly category: NotificationCategory;
    readonly serviceLabel: string;
} {
    switch (type) {
        case "qr_code":
            return {
                category: NotificationCategory.BRANDING,
                serviceLabel: "QR-Code LTMNU",
            };
        case "papanisasi":
            return {
                category: NotificationCategory.BRANDING,
                serviceLabel: "Papanisasi / Plang Masjid",
            };
        case "publikasi":
            return {
                category: NotificationCategory.PUBLICATION,
                serviceLabel: "Publikasi Masjid",
            };
        case "verifikasi":
            return {
                category: NotificationCategory.VERIFICATION,
                serviceLabel: "Verifikasi Masjid",
            };
        case "akun":
            return {
                category: NotificationCategory.ACCOUNT,
                serviceLabel: "Pendaftaran Akun Pengurus",
            };
    }
}

export class AutonomousWorkflowNotifier implements WorkflowNotificationPort {
    constructor(private readonly notificationService: NotificationService) {}

    /**
     * Fase 1: Pengajuan (Pengurus Masjid -> Admin LTMNU)
     * Dual-channel (DB Dashboard + Async WAHA Queue) ke:
     * 1. Admin LTMNU: "Ada pengajuan baru"
     * 2. Pengurus Masjid: "Pengajuan terkirim"
     */
    async notifyPhase1Submission(
        payload: WorkflowPhasePayload,
    ): Promise<WorkflowPhaseDispatchSummaryDTO> {
        const serviceLabel = resolveServiceLabel(payload);
        const mosqueDisplay = resolveMosqueDisplay(payload);
        const mosqueShort = payload.mosqueName?.trim() || "Masjid Anda";
        const notesSuffix = payload.notes?.trim()
            ? `\nCatatan: ${payload.notes.trim()}`
            : "";

        const managerTargetIds = payload.submitterUserId
            ? [payload.submitterUserId]
            : payload.mosqueManagerUserId
              ? [payload.mosqueManagerUserId]
              : payload.actor.role === UserRole.PENGURUS_MASJID
                ? [payload.actor.userId]
                : undefined;

        const targets: WorkflowPhaseDispatchSummaryDTO["targets"][number][] = [];

        const adminSummary = await this.dispatchAndCollect({
            ...this.buildBaseBlastRequest(payload, "PHASE_1_SUBMISSION"),
            roleTarget: UserRole.ADMIN_LTMNU,
            targetRoles: [UserRole.ADMIN_LTMNU],
            targetUserIds: undefined,
            actionUrl: resolveAdminActionUrl(payload),
            customTitle: `[${serviceLabel}] Ada Pengajuan Baru - ${mosqueShort}`,
            customMessage: `Ada pengajuan baru ${serviceLabel.toLowerCase()} dari ${mosqueDisplay}. Mohon lakukan pemeriksaan melalui Dashboard Admin LTMNU.${notesSuffix}`,
        });
        targets.push(adminSummary);

        const mosqueSummary = await this.dispatchAndCollect({
            ...this.buildBaseBlastRequest(payload, "PHASE_1_SUBMISSION"),
            roleTarget: UserRole.PENGURUS_MASJID,
            targetRoles: managerTargetIds ? undefined : [UserRole.PENGURUS_MASJID],
            targetUserIds: managerTargetIds,
            actionUrl: resolveMosqueActionUrl(payload),
            customTitle: `[${serviceLabel}] Pengajuan Terkirim - ${mosqueShort}`,
            customMessage: `Pengajuan ${serviceLabel.toLowerCase()} untuk ${mosqueDisplay} berhasil terkirim dan sedang menunggu pemeriksaan Admin LTMNU.${notesSuffix}`,
        });
        targets.push(mosqueSummary);

        return {
            phase: "PHASE_1_SUBMISSION",
            referenceId: payload.referenceId ?? payload.mosqueId ?? null,
            targets,
        };
    }

    /**
     * Fase 2: Review & Eskalasi (Admin LTMNU -> Super Admin)
     * Dual-channel (DB Dashboard + Async WAHA Queue) ke:
     * 1. Super Admin: "Butuh persetujuan"
     * 2. Admin LTMNU: "Berhasil diteruskan"
     * (Opsional 3. Pengurus Masjid: info status antrean / waktu tunggu)
     */
    async notifyPhase2Escalation(
        payload: WorkflowPhasePayload,
    ): Promise<WorkflowPhaseDispatchSummaryDTO> {
        const serviceLabel = resolveServiceLabel(payload);
        const mosqueDisplay = resolveMosqueDisplay(payload);
        const mosqueShort = payload.mosqueName?.trim() || "Masjid Anda";
        const notesSuffix = payload.notes?.trim()
            ? `\nCatatan: ${payload.notes.trim()}`
            : "";

        const adminTargetIds = payload.escalatedByAdminId
            ? [payload.escalatedByAdminId]
            : payload.actor.role === UserRole.ADMIN_LTMNU
              ? [payload.actor.userId]
              : undefined;

        const targets: WorkflowPhaseDispatchSummaryDTO["targets"][number][] = [];

        const superAdminSummary = await this.dispatchAndCollect({
            ...this.buildBaseBlastRequest(payload, "PHASE_2_ESCALATION"),
            roleTarget: UserRole.SUPER_ADMIN,
            targetRoles: [UserRole.SUPER_ADMIN],
            targetUserIds: undefined,
            actionUrl: resolveSuperAdminActionUrl(payload),
            customTitle: `[${serviceLabel}] Butuh Persetujuan - ${mosqueShort}`,
            customMessage: `Pengajuan ${serviceLabel.toLowerCase()} untuk ${mosqueDisplay} telah direview oleh Admin LTMNU dan membutuhkan persetujuan final Super Admin.${notesSuffix}`,
        });
        targets.push(superAdminSummary);

        const adminSummary = await this.dispatchAndCollect({
            ...this.buildBaseBlastRequest(payload, "PHASE_2_ESCALATION"),
            roleTarget: UserRole.ADMIN_LTMNU,
            targetRoles: adminTargetIds ? undefined : [UserRole.ADMIN_LTMNU],
            targetUserIds: adminTargetIds,
            actionUrl: resolveAdminActionUrl(payload),
            customTitle: `[${serviceLabel}] Berhasil Diteruskan ke Super Admin - ${mosqueShort}`,
            customMessage: `Pengajuan ${serviceLabel.toLowerCase()} untuk ${mosqueDisplay} berhasil diteruskan ke Super Admin untuk persetujuan final.${notesSuffix}`,
        });
        targets.push(adminSummary);

        if (payload.notifyMosqueWaiting && payload.mosqueId) {
            const waitingMessage =
                payload.mosqueWaitingMessage?.trim() ||
                `Pengajuan ${serviceLabel.toLowerCase()} untuk ${mosqueDisplay} telah diteruskan Admin LTMNU ke Super Admin. Mohon menunggu proses persetujuan sesuai antrean; keputusan akan diinformasikan otomatis via WhatsApp & Dashboard.`;

            const mosqueWaitingSummary = await this.dispatchAndCollect({
                ...this.buildBaseBlastRequest(payload, "PHASE_2_ESCALATION"),
                roleTarget: UserRole.PENGURUS_MASJID,
                targetRoles: [UserRole.PENGURUS_MASJID],
                targetUserIds: payload.mosqueManagerUserId
                    ? [payload.mosqueManagerUserId]
                    : undefined,
                actionUrl: resolveMosqueActionUrl(payload),
                customTitle: `[${serviceLabel}] Menunggu Persetujuan Super Admin - ${mosqueShort}`,
                customMessage: waitingMessage,
            });
            targets.push(mosqueWaitingSummary);
        }

        return {
            phase: "PHASE_2_ESCALATION",
            referenceId: payload.referenceId ?? payload.mosqueId ?? null,
            targets,
        };
    }

    /**
     * Fase 3: Alur Balik / Keputusan Final (Super Admin -> Admin LTMNU & Pengurus Masjid)
     * Dual-channel (DB Dashboard + Async WAHA Queue) ke:
     * 1. Admin LTMNU: "Status diperbarui Super Admin"
     * 2. Pengurus Masjid: "Pengajuan disetujui/ditolak/perlu revisi"
     */
    async notifyPhase3Decision(
        payload: WorkflowPhasePayload,
    ): Promise<WorkflowPhaseDispatchSummaryDTO> {
        const serviceLabel = resolveServiceLabel(payload);
        const mosqueDisplay = resolveMosqueDisplay(payload);
        const mosqueShort = payload.mosqueName?.trim() || "Masjid Anda";
        const decisionLabel = resolveDecisionLabel(payload);
        const notesSuffix = payload.notes?.trim()
            ? `\nCatatan/Instruksi: ${payload.notes.trim()}`
            : "";

        const targets: WorkflowPhaseDispatchSummaryDTO["targets"][number][] = [];

        const adminSummary = await this.dispatchAndCollect({
            ...this.buildBaseBlastRequest(payload, "PHASE_3_DECISION"),
            roleTarget: UserRole.ADMIN_LTMNU,
            targetRoles: [UserRole.ADMIN_LTMNU],
            targetUserIds: payload.escalatedByAdminId
                ? [payload.escalatedByAdminId]
                : undefined,
            actionUrl: resolveAdminActionUrl(payload),
            customTitle: `[${serviceLabel}] Status Diperbarui Super Admin (${decisionLabel}) - ${mosqueShort}`,
            customMessage: `Super Admin telah memperbarui status pengajuan ${serviceLabel.toLowerCase()} untuk ${mosqueDisplay} menjadi ${decisionLabel}.${notesSuffix}`,
        });
        targets.push(adminSummary);

        const mosqueSummary = await this.dispatchAndCollect({
            ...this.buildBaseBlastRequest(payload, "PHASE_3_DECISION"),
            roleTarget: UserRole.PENGURUS_MASJID,
            targetRoles: [UserRole.PENGURUS_MASJID],
            targetUserIds: payload.mosqueManagerUserId
                ? [payload.mosqueManagerUserId]
                : undefined,
            actionUrl: resolveMosqueActionUrl(payload),
            customTitle: `[${serviceLabel}] Pengajuan ${decisionLabel} - ${mosqueShort}`,
            customMessage: `Pengajuan ${serviceLabel.toLowerCase()} untuk ${mosqueDisplay} telah diputuskan dengan status ${decisionLabel}.${notesSuffix}`,
        });
        targets.push(mosqueSummary);

        return {
            phase: "PHASE_3_DECISION",
            referenceId: payload.referenceId ?? payload.mosqueId ?? null,
            targets,
        };
    }

    /**
     * Handler generik untuk memicu Fase 1, Fase 2, atau Fase 3 dari HTTP Controller.
     */
    async triggerPhaseEvent(
        actor: WorkflowActor,
        dto: TriggerWorkflowPhaseEventRequestDTO,
    ): Promise<WorkflowPhaseDispatchSummaryDTO> {
        const mapped = mapSpecTypeToCategoryAndLabel(dto.type);
        const basePayload: WorkflowPhasePayload = {
            actor,
            category: mapped.category,
            serviceLabel: dto.serviceLabel?.trim() || mapped.serviceLabel,
            referenceId: dto.referenceId,
            mosqueId: dto.mosqueId,
            mosqueName: dto.mosqueName,
            ltmnuCode: dto.ltmnuCode,
            submitterUserId: dto.submitterUserId,
            notes: dto.notes,
            actionUrl: dto.actionUrl,
            ...this.resolvePhaseStatusFields(dto),
        };

        if (dto.phase === "PHASE_1_SUBMISSION") {
            return this.notifyPhase1Submission(basePayload);
        }

        if (dto.phase === "PHASE_2_ESCALATION") {
            return this.notifyPhase2Escalation(basePayload);
        }

        return this.notifyPhase3Decision(basePayload);
    }

    async notifySubmission(payload: WorkflowTransitionPayload): Promise<void> {
        await this.dispatchBlast(payload, ADMIN_REVIEWER_ROLES);
    }

    async notifyApproval(payload: WorkflowTransitionPayload): Promise<void> {
        await this.dispatchBlast(payload, MOSQUE_MANAGER_ROLES);
    }

    async notifyRejection(payload: WorkflowTransitionPayload): Promise<void> {
        await this.dispatchBlast(payload, MOSQUE_MANAGER_ROLES);
    }

    private resolvePhaseStatusFields(
        dto: TriggerWorkflowPhaseEventRequestDTO,
    ): Partial<WorkflowTransitionPayload> {
        if (dto.type === "verifikasi") {
            if (dto.phase === "PHASE_1_SUBMISSION") {
                return { verificationStatus: VerificationStatus.DIAJUKAN };
            }
            if (dto.phase === "PHASE_2_ESCALATION") {
                return { verificationStatus: VerificationStatus.DIREKOMENDASIKAN };
            }
            const status =
                dto.decision === "PERLU_REVISI"
                    ? VerificationStatus.PERLU_REVISI
                    : dto.decision === "DITOLAK"
                      ? VerificationStatus.DITOLAK
                      : VerificationStatus.TERVERIFIKASI;
            return { verificationStatus: status };
        }

        if (dto.type === "publikasi") {
            if (dto.phase !== "PHASE_3_DECISION") {
                return { publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN };
            }
            return {
                publicationStatus:
                    dto.decision === "DITOLAK"
                        ? PublicationStatus.DITOLAK
                        : PublicationStatus.DISETUJUI,
            };
        }

        if (dto.type === "papanisasi") {
            if (dto.phase !== "PHASE_3_DECISION") {
                return { papanisasiStatus: PapanisasiStatus.MENUNGGU_PERSETUJUAN };
            }
            const status =
                dto.decision === "PERLU_REVISI"
                    ? PapanisasiStatus.PERLU_REVISI
                    : dto.decision === "DITOLAK"
                      ? PapanisasiStatus.DITOLAK
                      : PapanisasiStatus.DISETUJUI;
            return { papanisasiStatus: status };
        }

        if (dto.type === "qr_code") {
            if (dto.phase === "PHASE_1_SUBMISSION") {
                return { brandingStatus: BrandingRequestStatus.DIAJUKAN };
            }
            if (dto.phase === "PHASE_2_ESCALATION") {
                return { brandingStatus: BrandingRequestStatus.DIPROSES };
            }
            const status =
                dto.decision === "DITOLAK"
                    ? BrandingRequestStatus.DITOLAK
                    : dto.decision === "DIPROSES"
                      ? BrandingRequestStatus.DIPROSES
                      : BrandingRequestStatus.SELESAI;
            return { brandingStatus: status };
        }

        return {
            accountStatus:
                dto.decision === "DITOLAK" ? AccountStatus.DITOLAK : AccountStatus.AKTIF,
        };
    }

    private buildBaseBlastRequest(
        payload: WorkflowPhasePayload,
        phase: NotificationWorkflowPhase,
    ): Omit<
        SendWorkflowStatusBlastRequestDTO,
        "roleTarget" | "targetRoles" | "targetUserIds" | "customTitle" | "customMessage"
    > {
        return {
            actorId: payload.actor.userId,
            actorRole: payload.actor.role,
            category: payload.category,
            channel: NotificationChannel.BOTH,
            mosqueId: payload.mosqueId,
            referenceId: payload.referenceId ?? payload.mosqueId,
            mosqueName: payload.mosqueName,
            ltmnuCode: payload.ltmnuCode,
            serviceLabel: resolveServiceLabel(payload),
            phase,
            verificationStatus: payload.verificationStatus,
            publicationStatus: payload.publicationStatus,
            papanisasiStatus: payload.papanisasiStatus,
            accountStatus: payload.accountStatus,
            brandingStatus: payload.brandingStatus,
            actionUrl: payload.actionUrl,
            notes: payload.notes,
            isSystemDispatch: true,
            deliveryMode: "async",
        };
    }

    private async dispatchAndCollect(
        request: SendWorkflowStatusBlastRequestDTO,
    ): Promise<WorkflowPhaseDispatchSummaryDTO["targets"][number]> {
        const roleTarget = request.roleTarget ?? UserRole.PENGURUS_MASJID;

        try {
            const result = await this.notificationService.sendWorkflowStatusBlast(request);

            if (!result.ok) {
                console.error(
                    `[AutonomousWorkflowNotifier] Gagal memicu notifikasi ${request.phase ?? request.category} ke ${roleTarget} (mosqueId=${request.mosqueId ?? "-"}):`,
                    result.error,
                );
                return {
                    roleTarget,
                    stateCode: "ERROR",
                    totalRecipients: 0,
                    inAppCreatedCount: 0,
                    waQueuedCount: 0,
                    waSentCount: 0,
                    waSkippedCount: 0,
                    waFailedCount: 0,
                };
            }

            if (result.value.waFailedCount > 0) {
                console.warn(
                    `[AutonomousWorkflowNotifier] ${result.value.waFailedCount}/${result.value.totalRecipients} pengiriman WhatsApp gagal untuk ${request.category} (${result.value.stateCode}, roleTarget=${roleTarget}).`,
                );
            }

            return {
                roleTarget,
                stateCode: result.value.stateCode,
                totalRecipients: result.value.totalRecipients,
                inAppCreatedCount: result.value.inAppCreatedCount,
                waQueuedCount: result.value.waQueuedCount ?? 0,
                waSentCount: result.value.waSentCount,
                waSkippedCount: result.value.waSkippedCount,
                waFailedCount: result.value.waFailedCount,
            };
        } catch (error: unknown) {
            console.error(
                `[AutonomousWorkflowNotifier] Exception saat memicu notifikasi ${request.phase ?? request.category} ke ${roleTarget}:`,
                error,
            );
            return {
                roleTarget,
                stateCode: "EXCEPTION",
                totalRecipients: 0,
                inAppCreatedCount: 0,
                waQueuedCount: 0,
                waSentCount: 0,
                waSkippedCount: 0,
                waFailedCount: 0,
            };
        }
    }

    private async dispatchBlast(
        payload: WorkflowTransitionPayload,
        defaultRoles: readonly UserRole[],
    ): Promise<void> {
        const hasExplicitUserIds =
            Array.isArray(payload.targetUserIds) && payload.targetUserIds.length > 0;

        const resolvedTargetRoles = hasExplicitUserIds
            ? payload.targetRoles
            : (payload.targetRoles ?? defaultRoles);

        try {
            const result = await this.notificationService.sendWorkflowStatusBlast({
                actorId: payload.actor.userId,
                actorRole: payload.actor.role,
                category: payload.category,
                channel: NotificationChannel.BOTH,
                mosqueId: payload.mosqueId,
                ...(payload.referenceId ? { referenceId: payload.referenceId } : {}),
                mosqueName: payload.mosqueName,
                ltmnuCode: payload.ltmnuCode,
                verificationStatus: payload.verificationStatus,
                publicationStatus: payload.publicationStatus,
                papanisasiStatus: payload.papanisasiStatus,
                accountStatus: payload.accountStatus,
                brandingStatus: payload.brandingStatus,
                actionUrl: payload.actionUrl,
                targetRoles: resolvedTargetRoles,
                targetUserIds: payload.targetUserIds,
                notes: payload.notes,
                isSystemDispatch: true,
            });

            if (!result.ok) {
                console.error(
                    `[AutonomousWorkflowNotifier] Gagal memicu notifikasi ${payload.category} (mosqueId=${payload.mosqueId ?? "-"}):`,
                    result.error,
                );
            } else if (result.value.waFailedCount > 0) {
                console.warn(
                    `[AutonomousWorkflowNotifier] ${result.value.waFailedCount}/${result.value.totalRecipients} pengiriman WhatsApp gagal untuk ${payload.category} (${result.value.stateCode}, mosqueId=${payload.mosqueId ?? "-"}).`,
                );
            }
        } catch (error: unknown) {
            // Fault tolerance: kegagalan notifikasi/WAHA tidak boleh menggagalkan transaksi utama.
            console.error(
                `[AutonomousWorkflowNotifier] Exception saat memicu notifikasi ${payload.category} (mosqueId=${payload.mosqueId ?? "-"}):`,
                error,
            );
        }
    }
}
