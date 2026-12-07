import type { DomainAccountStatus, DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export interface ListUsersRequestDTO {
  readonly search?: string;
  readonly role?: DomainUserRole;
}

export interface AdminCreateUserRequestDTO {
  readonly name: string;
  readonly email: string;
  readonly username: string;
  readonly phone: string | null;
  readonly password: string;
  readonly role: DomainUserRole;
  readonly status: DomainAccountStatus;
  readonly mosqueId: string | null;
}
