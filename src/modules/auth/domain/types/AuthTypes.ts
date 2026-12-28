import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export type DomainAuthTokenType = "EMAIL_VERIFICATION" | "PASSWORD_RESET";

export type DomainWorshipPlaceType = "MASJID" | "MUSHOLLA";

export interface SessionPayload {
  readonly userId: string;
  readonly role: DomainUserRole;
  readonly mosqueId: string | null;
  readonly districtCode?: string | null;
  readonly sessionVersion: number;
}

export interface RegisterMosqueInput {
  readonly name: string;
  readonly type: DomainWorshipPlaceType;
  readonly districtCode: string;
  readonly subDistrictCode: string;
  readonly fullAddress: string;
}
