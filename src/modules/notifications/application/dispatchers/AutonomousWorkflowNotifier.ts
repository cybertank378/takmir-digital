import {
    type AccountStatus,
    type BrandingRequestStatus,
    type NotificationCategory,
    NotificationChannel,
    type PapanisasiStatus,
    type PublicationStatus,
    UserRole,
    type VerificationStatus,
} from "@/libs/enums";
import type { NotificationService } from "@/modules/notifications/application/services/NotificationService";

export interface WorkflowActor {
    readonly userId: string;
    readonly role: UserRole;
}

export interface WorkflowTransitionPayload {
    readonly actor: WorkflowActor;
    readonly category: NotificationCategory;
    readonly mosqueId?: string;
    readonly mosqueName?: string;
    readonly ltmnuCode?: string;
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

export interface WorkflowNotificationPort {
    notifySubmission(payload: WorkflowTransitionPayload): Promise<void>;
    notifyApproval(payload: WorkflowTransitionPayload): Promise<void>;
    notifyRejection(payload: WorkflowTransitionPayload): Promise<void>;
}

const ADMIN_REVIEWER_ROLES: readonly UserRole[] = [
    UserRole.ADMIN_LTMNU,
    UserRole.SUPER_ADMIN,
];

const MOSQUE_MANAGER_ROLES: readonly UserRole[] = [UserRole.PENGURUS_MASJID];

export class AutonomousWorkflowNotifier implements WorkflowNotificationPort {
    constructor(private readonly notificationService: NotificationService) { }

    async notifySubmission(payload: WorkflowTransitionPayload): Promise<void> {
        await this.dispatchBlast(payload, ADMIN_REVIEWER_ROLES);
    }

    async notifyApproval(payload: WorkflowTransitionPayload): Promise<void> {
        await this.dispatchBlast(payload, MOSQUE_MANAGER_ROLES);
    }

    async notifyRejection(payload: WorkflowTransitionPayload): Promise<void> {
        await this.dispatchBlast(payload, MOSQUE_MANAGER_ROLES);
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