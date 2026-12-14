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
  readonly verificationStatus?: string;
  readonly publicationStatus?: string;
  readonly initialSummary: FacilitySummaryDTO;
  readonly initialFacilities: readonly FacilityDTO[];
  readonly initialRequests: readonly BrandingRequestDTO[];
}

export function FacilitiesSection({
  mosqueId,
  mosqueName,
  ltmnuCode,
  canPrintQr = false,
  verificationStatus,
  publicationStatus,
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
      verificationStatus={verificationStatus}
      publicationStatus={publicationStatus}
      initialSummary={initialSummary}
      initialFacilities={initialFacilities}
      initialRequests={initialRequests}
    />
  );
}
