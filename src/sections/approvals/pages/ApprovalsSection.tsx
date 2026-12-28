import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { SuperAdminApprovalsWorkspace } from "@/sections/approvals/organisms/SuperAdminApprovalsWorkspace";

interface ApprovalsSectionProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

export function ApprovalsSection({ initialMosques }: ApprovalsSectionProps) {
  return <SuperAdminApprovalsWorkspace initialMosques={initialMosques} />;
}
