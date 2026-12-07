import type { PublicMosqueDTO } from "@/modules/portal/domain/types/PortalTypes";
import {
  type RawPublicMosqueCandidate,
  toPublicMosqueDTO,
} from "@/modules/portal/domain/utils/portalSanitizers";

export function mapCandidateToPublicMosqueDTO(raw: RawPublicMosqueCandidate): PublicMosqueDTO {
  return toPublicMosqueDTO(raw);
}
