import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export interface ReportActor {
  readonly userId: string;
  readonly role: DomainUserRole;
  readonly name: string;
  readonly mosqueId: string | null;
  readonly districtCode?: string | null;
}

export interface ReportRequestMeta {
  readonly ipAddress?: string | null;
  readonly userAgent?: string | null;
}
