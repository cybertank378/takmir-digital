import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export interface UserQueryFilter {
  readonly search?: string;
  readonly role?: DomainUserRole;
}

export function buildUserQuery(filter: UserQueryFilter = {}): UserQueryFilter {
  return {
    search: filter.search?.trim() || undefined,
    role: filter.role,
  };
}
