import type { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type { BrandingRequestDTO } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";

export function toBrandingRequestDTO(entity: BrandingRequestEntity): BrandingRequestDTO {
  return entity.toDTO();
}
