// src/modules/notifications/domain/policies/NotificationAuthorizationPolicy.ts
import { UserRole } from "@/libs/enums";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export class NotificationAuthorizationPolicy {
    canRead(role: DomainUserRole): boolean {
        return role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN_LTMNU;
    }

    canManage(role: DomainUserRole): boolean {
        return role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN_LTMNU;
    }

    canDeleteOrRestore(role: DomainUserRole): boolean {
        return role === UserRole.SUPER_ADMIN;
    }
}