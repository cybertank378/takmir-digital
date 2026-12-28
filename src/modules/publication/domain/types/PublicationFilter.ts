import type { PublicationStatus } from "@/libs/enums";

export interface PublicationFilter {
  readonly search?: string;
  readonly status?: PublicationStatus;
  readonly mosqueId?: string;
  readonly districtCode?: string;
  readonly submittedById?: string;
  readonly overdueOnly?: boolean;
  readonly page?: number;
  readonly limit?: number;
}
