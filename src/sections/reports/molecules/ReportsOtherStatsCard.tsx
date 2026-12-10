"use client";

import { ReportsSectionCard } from "@/sections/reports/atoms/ReportsSectionCard";
import type { ReportsSummaryStats } from "@/sections/reports/utils/reportsAnalyticsHelpers";

interface ReportsOtherStatsCardProps {
    readonly summary: ReportsSummaryStats;
}

export function ReportsOtherStatsCard({ summary }: ReportsOtherStatsCardProps) {
    return (
        <ReportsSectionCard title="Statistik Lainnya">
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 text-center">
                    <p className="text-xs font-medium text-[#64748b]">Afiliasi NU</p>
                    <p className="tabular-nums mt-1 text-xl font-bold text-[#172b24]">
                        {summary.nuAffiliated}{" "}
                        <span className="text-xs font-normal text-[#64748b]">
                            Entitas ({summary.nuPct}%)
                        </span>
                    </p>
                </div>

                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 text-center">
                    <p className="text-xs font-medium text-[#64748b]">Masjid</p>
                    <p className="tabular-nums mt-1 text-xl font-bold text-[#172b24]">
                        {summary.masjidCount} <span className="text-xs font-normal text-[#64748b]">Unit</span>
                    </p>
                </div>

                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 text-center">
                    <p className="text-xs font-medium text-[#64748b]">Musholla</p>
                    <p className="tabular-nums mt-1 text-xl font-bold text-[#172b24]">
                        {summary.mushollaCount}{" "}
                        <span className="text-xs font-normal text-[#64748b]">Unit</span>
                    </p>
                </div>
            </div>
        </ReportsSectionCard>
    );
}