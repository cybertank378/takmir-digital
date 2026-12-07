import type {
  PublicDashboardDTO,
  PublicMosqueDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import { PublicPortalWorkspace } from "@/sections/portal/organisms/PublicPortalWorkspace";

interface PortalSectionProps {
  readonly dashboard: PublicDashboardDTO;
  readonly initialDirectory: readonly PublicMosqueDTO[];
}

export function PortalSection({ dashboard, initialDirectory }: PortalSectionProps) {
  return <PublicPortalWorkspace dashboard={dashboard} initialDirectory={initialDirectory} />;
}
