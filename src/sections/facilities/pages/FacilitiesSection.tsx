import type { BrandingRequestDTO } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type {
  FacilityDTO,
  FacilitySummaryDTO,
} from "@/modules/facilities/domain/types/FacilityTypes";
import { FacilitiesWorkspaceView } from "@/sections/facilities/organisms/FacilitiesWorkspaceView";

interface FacilitiesSectionProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly canPrintQr?: boolean;
  readonly initialSummary: FacilitySummaryDTO;
  readonly initialFacilities: readonly FacilityDTO[];
  readonly initialRequests: readonly BrandingRequestDTO[];
}

export function FacilitiesSection({
  mosqueId,
  mosqueName,
  ltmnuCode,
  canPrintQr = false,
  initialSummary,
  initialFacilities,
  initialRequests,
}: FacilitiesSectionProps) {
  return (
    <FacilitiesWorkspaceView
      mosqueId={mosqueId}
      mosqueName={mosqueName}
      ltmnuCode={ltmnuCode}
      canPrintQr={canPrintQr}
      initialSummary={initialSummary}
      initialFacilities={initialFacilities}
      initialRequests={initialRequests}
    />
  );
}
