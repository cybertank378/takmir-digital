import type { UserRole } from "@/libs/enums";
import { type Permission, ROUTE_PERMISSION_RULES, roleConfig } from "@/security/rbacConfig";

export function canAccess(role: UserRole, permission: Permission): boolean {
  const config = roleConfig[role];
  if (!config) {
    return false;
  }
  return config.permissions.includes(permission);
}

export function canAccessAny(role: UserRole, permissions: readonly Permission[]): boolean {
  return permissions.some((permission) => canAccess(role, permission));
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  const matched = ROUTE_PERMISSION_RULES.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
  );

  if (!matched) {
    return false;
  }

  return canAccess(role, matched.permission);
}
