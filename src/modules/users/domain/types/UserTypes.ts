import type { UserRole } from "@/libs/enums";

export type DomainUserRole = UserRole;

export type DomainAccountStatus =
  | "MENUNGGU_VERIFIKASI_EMAIL"
  | "MENUNGGU_PERSETUJUAN"
  | "AKTIF"
  | "NONAKTIF"
  | "DITOLAK";

export interface UserFilters {
  readonly search?: string;
  readonly role?: DomainUserRole;
  readonly status?: DomainAccountStatus;
  readonly page?: number;
  readonly limit?: number;
}

export interface UsersPaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
}

export interface AccountDashboardStats {
  readonly totalAccounts: number;
  readonly superAdminCount: number;
  readonly adminLtmnuCount: number;
  readonly pengurusMasjidCount: number;
}

export interface PublicUserDTO {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly username: string;
  readonly phone: string | null;
  readonly role: DomainUserRole;
  readonly status: DomainAccountStatus;
  readonly mosqueId: string | null;
  readonly mosqueName: string | null;
  readonly districtCode: string | null;
  readonly districtName: string | null;
  readonly emailVerifiedAt: Date | null;
  readonly lastLoginAt: Date | null;
  readonly createdAt: Date;
}
