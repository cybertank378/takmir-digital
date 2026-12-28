import type {
  AdminMosqueSummaryDTO,
  PaginatedRegistrationsDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import type { VerificationMode } from "@/sections/verifications/molecules/VerificationsHeader";
import { VerificationsWorkspace } from "@/sections/verifications/organisms/VerificationsWorkspace";

interface VerificationsSectionProps {
  readonly initialData: PaginatedRegistrationsDTO;
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
  readonly userRole: DomainUserRole;
  readonly assignedDistrictName?: string | null;
  readonly initialMode?: VerificationMode;
  readonly scopeError?: string | null;
}

export function VerificationsSection({
  initialData,
  initialMosques,
  userRole,
  assignedDistrictName,
  initialMode,
  scopeError,
}: VerificationsSectionProps) {
  return (
    <VerificationsWorkspace
      initialData={initialData}
      initialMosques={initialMosques}
      userRole={userRole}
      assignedDistrictName={assignedDistrictName}
      initialMode={initialMode}
      scopeError={scopeError}
    />
  );
}
