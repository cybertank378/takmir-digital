import type { DomainNuOrgType } from "@/modules/takmirs/domain/types/TakmirTypes";

export interface UpsertTakmirRequestDTO {
  readonly id?: string;
  readonly mosqueId: string;
  readonly fullName: string;
  readonly gender: string;
  readonly phone: string;
  readonly primaryRole: string;
}

export interface AddTakmirNuAmanahRequestDTO {
  readonly mosqueId: string;
  readonly takmirId: string;
  readonly orgType: DomainNuOrgType;
  readonly orgName: string;
  readonly orgLevel: string;
  readonly position: string;
}
