import type { AdminMosqueListFilters } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { PublicationDecision } from "@/modules/mosques/domain/policies/PublicationPolicy";
import type {
  AdminRecommendationDecision,
  SuperAdminVerificationDecision,
} from "@/modules/mosques/domain/policies/VerificationStateMachine";

export type ListMosquesAdminRequestDTO = AdminMosqueListFilters;

export interface AdminRecommendationRequestDTO {
  readonly mosqueId: string;
  readonly decision: AdminRecommendationDecision;
  readonly notes: string;
}

export interface SuperAdminVerificationRequestDTO {
  readonly mosqueId: string;
  readonly decision: SuperAdminVerificationDecision;
  readonly notes: string;
}

export interface SuperAdminPublicationRequestDTO {
  readonly mosqueId: string;
  readonly decision: PublicationDecision;
  readonly notes: string;
}
