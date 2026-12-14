"use client";

import { ReportsSectionCard } from "@/sections/reports/atoms/ReportsSectionCard";
import type { MonthlyGrowthPoint } from "@/sections/reports/utils/reportsAnalyticsHelpers";

interface ReportsGrowthCardProps {
    readonly monthlyGrowth: readonly MonthlyGrowthPoint[];
}

export function ReportsGrowthCard({ monthlyGrowth }: ReportsGrowthCardProps) {
    const maxMonthlyCount = Math.max(1, ...monthlyGrowth.map((m) => m.count));

    return (
        <ReportsSectionCard title="Pertumbuhan Pendaftaran">
            {monthlyGrowth.length === 0 ? (
                <p className="mt-4 text-xs text-[#64748b]">Belum ada riwayat pendaftaran bulanan.</p>
            ) : (
                <div className="mt-4 space-y-3">
                    {monthlyGrowth.map((item) => {
                        const widthPct = Math.max(8, Math.round((item.count / maxMonthlyCount) * 100));
                        return (
                            <div key={item.sortKey} className="grid grid-cols-12 items-center gap-3">
                                <span className="col-span-4 truncate text-xs font-medium text-[#334155]">
                                    {item.label}
                                </span>
                                <div className="col-span-7 h-2.5 overflow-hidden rounded-full bg-[#e2e8f0]">
                                    <div
                                        className="h-full rounded-full bg-[#16734f]"
                                        style={{ width: `${widthPct}%` }}
                                    />
                                </div>
                                <span className="tabular-nums col-span-1 text-right text-xs font-bold text-[#172b24]">
                                    {item.count}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </ReportsSectionCard>
    );
}