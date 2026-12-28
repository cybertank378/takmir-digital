"use client";

import { useMemo, useState } from "react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { ComprehensiveReportPayload } from "@/modules/reports/domain/types/ReportExportTypes";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { ReportsDistrictMapCard } from "@/sections/reports/molecules/ReportsDistrictMapCard";
import { ReportsExportCard } from "@/sections/reports/molecules/ReportsExportCard";
import { ReportsGrowthCard } from "@/sections/reports/molecules/ReportsGrowthCard";
import { ReportsKpiCards } from "@/sections/reports/molecules/ReportsKpiCards";
import { ReportsOtherStatsCard } from "@/sections/reports/molecules/ReportsOtherStatsCard";
import { ReportsPrintableDocument } from "@/sections/reports/molecules/ReportsPrintableDocument";
import { ReportsStatusRadarCard } from "@/sections/reports/molecules/ReportsStatusRadarCard";
import {
  buildDistrictStats,
  buildMonthlyGrowth,
  buildRadarStatusData,
  buildReportsSummary,
} from "@/sections/reports/utils/reportsAnalyticsHelpers";

interface ReportsAnalyticsWorkspaceProps {
  readonly mosques: readonly AdminMosqueSummaryDTO[];
  readonly actorRole: DomainUserRole;
  readonly assignedDistrictName?: string | null;
}

export function ReportsAnalyticsWorkspace({
  mosques,
  actorRole,
  assignedDistrictName,
}: ReportsAnalyticsWorkspaceProps) {
  const [printReport, setPrintReport] = useState<ComprehensiveReportPayload | null>(null);
  const summary = useMemo(() => buildReportsSummary(mosques), [mosques]);
  const radarData = useMemo(() => buildRadarStatusData(summary), [summary]);
  const districtStats = useMemo(() => buildDistrictStats(mosques), [mosques]);
  const monthlyGrowth = useMemo(() => buildMonthlyGrowth(mosques), [mosques]);

  return (
    <>
      <div className="space-y-5 print:hidden">
        <ReportsKpiCards summary={summary} />

        <ReportsExportCard
          actorRole={actorRole}
          assignedDistrictName={assignedDistrictName}
          districtStats={districtStats}
          totalMosques={summary.total}
          onPreparePrintReport={setPrintReport}
        />

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <ReportsStatusRadarCard summary={summary} radarData={radarData} />
          <ReportsDistrictMapCard mosques={mosques} districtStats={districtStats} />
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <ReportsOtherStatsCard summary={summary} />
          <ReportsGrowthCard monthlyGrowth={monthlyGrowth} />
        </section>
      </div>

      <ReportsPrintableDocument report={printReport} />
    </>
  );
}
