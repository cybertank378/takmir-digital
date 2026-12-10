"use client";

import { useMemo } from "react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { ReportsDistrictMapCard } from "@/sections/reports/molecules/ReportsDistrictMapCard";
import { ReportsExportCard } from "@/sections/reports/molecules/ReportsExportCard";
import { ReportsGrowthCard } from "@/sections/reports/molecules/ReportsGrowthCard";
import { ReportsKpiCards } from "@/sections/reports/molecules/ReportsKpiCards";
import { ReportsOtherStatsCard } from "@/sections/reports/molecules/ReportsOtherStatsCard";
import { ReportsStatusRadarCard } from "@/sections/reports/molecules/ReportsStatusRadarCard";
import {
  buildDistrictStats,
  buildMonthlyGrowth,
  buildRadarStatusData,
  buildReportsSummary,
} from "@/sections/reports/utils/reportsAnalyticsHelpers";

interface ReportsAnalyticsWorkspaceProps {
  readonly mosques: readonly AdminMosqueSummaryDTO[];
}

export function ReportsAnalyticsWorkspace({ mosques }: ReportsAnalyticsWorkspaceProps) {
  const summary = useMemo(() => buildReportsSummary(mosques), [mosques]);
  const radarData = useMemo(() => buildRadarStatusData(summary), [summary]);
  const districtStats = useMemo(() => buildDistrictStats(mosques), [mosques]);
  const monthlyGrowth = useMemo(() => buildMonthlyGrowth(mosques), [mosques]);

  return (
    <div className="space-y-5">
      <ReportsKpiCards summary={summary} />

      <ReportsExportCard
        mosques={mosques}
        districtStats={districtStats}
        totalMosques={summary.total}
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
  );
}