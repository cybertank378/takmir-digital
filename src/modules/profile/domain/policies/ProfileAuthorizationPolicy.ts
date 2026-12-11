import { DomainError } from "@/core/errors/DomainError";

export interface ActorContext {
    readonly userId: string;
    readonly role: string;
}

export class ProfileAuthorizationPolicy {
    private static isPrivileged(role: string): boolean {
        return role === "SUPER_ADMIN" || role === "ADMIN_LTMNU";
    }

    public canReadProfile(actor: ActorContext, targetUserId: string): boolean {
        return actor.userId === targetUserId || ProfileAuthorizationPolicy.isPrivileged(actor.role);
    }

    public canUpdateOwnProfile(actor: ActorContext, targetUserId: string): boolean {
        return actor.userId === targetUserId;
    }

    public assertCanRead(actor: ActorContext, targetUserId: string): void {
        if (!this.canReadProfile(actor, targetUserId)) {
            throw new DomainError("FORBIDDEN_PROFILE_ACCESS", "Anda tidak berhak melihat profil ini.");
        }
    }

    public assertCanUpdateOwn(actor: ActorContext, targetUserId: string): void {
        if (!this.canUpdateOwnProfile(actor, targetUserId)) {
            throw new DomainError(
                "FORBIDDEN_PROFILE_UPDATE",
                "Anda hanya dapat mengubah profil milik sendiri.",
            );
        }
    }
}