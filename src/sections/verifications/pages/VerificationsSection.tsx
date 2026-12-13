import type {
  AdminMosqueSummaryDTO,
  PaginatedRegistrationsDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { VerificationsWorkspace } from "@/sections/verifications/organisms/VerificationsWorkspace";

interface VerificationsSectionProps {
  readonly initialData: PaginatedRegistrationsDTO;
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
  readonly userRole: DomainUserRole;
}

export function VerificationsSection({
  initialData,
  initialMosques,
  userRole,
}: VerificationsSectionProps) {
  return (
    <VerificationsWorkspace
      initialData={initialData}
      initialMosques={initialMosques}
      userRole={userRole}
    />
  );
}
