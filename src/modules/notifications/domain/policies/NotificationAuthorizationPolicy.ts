import type { UserRole } from "@prisma/client";

const WORKFLOW_BLAST_ROLES = new Set<UserRole>(["SUPER_ADMIN", "ADMIN_LTMNU"]);

export function canSendWorkflowBlast(actorRole: UserRole): boolean {
    return WORKFLOW_BLAST_ROLES.has(actorRole);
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