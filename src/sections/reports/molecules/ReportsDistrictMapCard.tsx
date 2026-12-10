"use client";

import dynamic from "next/dynamic";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { ReportsSectionCard } from "@/sections/reports/atoms/ReportsSectionCard";
import type { DistrictStatRow } from "@/sections/reports/utils/reportsAnalyticsHelpers";

const ReportsDistrictMap = dynamic(
    () =>
        import("@/sections/reports/organisms/ReportsDistrictMap").then((mod) => mod.ReportsDistrictMap),
    {
        ssr: false,
        loading: () => <div className="h-[260px] w-full animate-pulse rounded-xl bg-[#f1f5f9]" />,
    },
);

interface ReportsDistrictMapCardProps {
    readonly mosques: readonly AdminMosqueSummaryDTO[];
    readonly districtStats: readonly DistrictStatRow[];
}

export function ReportsDistrictMapCard({
    mosques,
    districtStats,
}: ReportsDistrictMapCardProps) {
    const mapLegend = (
        <div className="flex items-center gap-3 text-[11px] font-semibold text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#064d36] text-[9px] font-bold text-white">
                    M
                </span>
                <span>Masjid</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#0b8c87] text-[9px] font-bold text-white">
                    S
                </span>
                <span>Musholla</span>
            </span>
        </div>
    );

    return (
        <ReportsSectionCard title="Sebaran Masjid per Kecamatan" headerRight={mapLegend}>
            <ReportsDistrictMap mosques={mosques} />

            {districtStats.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                    {districtStats.map((row) => (
                        <span
                            key={row.districtName}
                            className="tabular-nums inline-flex items-center gap-1 rounded-full border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-0.5 text-[11px] font-medium text-[#334155]"
                        >
                            <span>{row.districtName}</span>
                            <span className="font-bold text-[#16734f]">({row.total})</span>
                        </span>
                    ))}
                </div>
            ) : null}
        </ReportsSectionCard>
    );
}