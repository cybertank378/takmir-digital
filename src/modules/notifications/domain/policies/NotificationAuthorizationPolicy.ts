import type { UserRole } from "@prisma/client";
import type { NotificationWorkflowPhase } from "@/modules/notifications/domain/types/NotificationMetadata";

const WORKFLOW_BLAST_ROLES = new Set<UserRole>(["SUPER_ADMIN", "ADMIN_LTMNU"]);

export function canSendWorkflowBlast(actorRole: UserRole): boolean {
    return WORKFLOW_BLAST_ROLES.has(actorRole);
}

export function canTriggerWorkflowPhase(
    actorRole: UserRole,
    phase: NotificationWorkflowPhase,
): boolean {
    if (phase === "PHASE_1_SUBMISSION") {
        return (
            actorRole === "PENGURUS_MASJID" ||
            actorRole === "ADMIN_LTMNU" ||
            actorRole === "SUPER_ADMIN"
        );
    }

    if (phase === "PHASE_2_ESCALATION") {
        return actorRole === "ADMIN_LTMNU" || actorRole === "SUPER_ADMIN";
    }

    return actorRole === "SUPER_ADMIN";
}

export function canProcessNotificationQueue(actorRole: UserRole): boolean {
    return actorRole === "SUPER_ADMIN";
}

export function canViewNotification(
    actorId: string,
    actorRole: UserRole,
    ownerUserId: string,
): boolean {
    if (actorRole === "SUPER_ADMIN") return true;
    return actorId === ownerUserId;
}

export function canMutateNotification(
    actorId: string,
    actorRole: UserRole,
    ownerUserId: string,
): boolean {
    if (actorRole === "SUPER_ADMIN") return true;
    return actorId === ownerUserId;
}

export function canRestoreNotification(
    actorId: string,
    actorRole: UserRole,
    ownerUserId: string,
): boolean {
    if (actorRole === "SUPER_ADMIN") return true;
    return actorId === ownerUserId;
}