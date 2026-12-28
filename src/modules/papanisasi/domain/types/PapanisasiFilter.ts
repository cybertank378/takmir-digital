import type { PapanisasiStatus } from "@/libs/enums";

export interface PapanisasiFilter {
  readonly search?: string;
  readonly status?: PapanisasiStatus;
  readonly mosqueId?: string;
  readonly submittedById?: string;
}

export interface NormalizedPapanisasiQuery {
  readonly page: number;
  readonly limit: number;
  readonly search?: string;
  readonly status?: PapanisasiStatus;
  readonly mosqueId?: string;
  readonly districtCode?: string;
  readonly submittedById?: string;
}
