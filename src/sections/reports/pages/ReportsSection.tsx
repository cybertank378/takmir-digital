import { BarChart3 } from "lucide-react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { ReportsAnalyticsWorkspace } from "@/sections/reports/organisms/ReportsAnalyticsWorkspace";
import { Badge } from "@/shared-ui/components/Badge";

interface ReportsSectionProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
  readonly actorRole: DomainUserRole;
  readonly assignedDistrictName?: string | null;
}

export function ReportsSection({
  initialMosques,
  actorRole,
  assignedDistrictName,
}: ReportsSectionProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
            <BarChart3 className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
              Laporan dan Statistik
            </h1>
            <p className="mt-0.5 text-sm text-[#64748b]">
              Rekapitulasi, analisis, dan unduh laporan data masjid TakmirDigital LTMNU Kota
              Tangerang.
            </p>
          </div>
        </div>
        {assignedDistrictName ? (
          <Badge variant="active">Wilayah Tugas: Kec. {assignedDistrictName}</Badge>
        ) : null}
      </div>

      <ReportsAnalyticsWorkspace
        mosques={initialMosques}
        actorRole={actorRole}
        assignedDistrictName={assignedDistrictName}
      />
    </div>
  );
}
