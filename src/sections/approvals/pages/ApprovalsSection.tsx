import { Check } from "lucide-react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { SuperAdminApprovalsWorkspace } from "@/sections/approvals/organisms/SuperAdminApprovalsWorkspace";

interface ApprovalsSectionProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

export function ApprovalsSection({ initialMosques }: ApprovalsSectionProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
          <Check className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
            Persetujuan Verifikasi
          </h1>
          <p className="mt-0.5 text-sm text-[#64748b]">
            Tinjau hasil verifikasi dan berikan keputusan persetujuan pendaftaran masjid.
          </p>
        </div>
      </div>

      <SuperAdminApprovalsWorkspace initialMosques={initialMosques} />
    </div>
  );
}
