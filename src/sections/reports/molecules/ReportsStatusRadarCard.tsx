"use client";

import { useEffect, useState } from "react";
import {
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    ResponsiveContainer,
    Tooltip,
} from "recharts";
import { ReportsSectionCard } from "@/sections/reports/atoms/ReportsSectionCard";
import type {
    RadarStatusPoint,
    ReportsSummaryStats,
} from "@/sections/reports/utils/reportsAnalyticsHelpers";

interface ReportsStatusRadarCardProps {
    readonly summary: ReportsSummaryStats;
    readonly radarData: readonly RadarStatusPoint[];
}

export function ReportsStatusRadarCard({ summary, radarData }: ReportsStatusRadarCardProps) {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const legendItems = [
        {
            key: "verified",
            label: "Terverifikasi",
            value: `${summary.verified} (${summary.verifiedPct}%)`,
            dotClass: "bg-[#168a4c]",
        },
        {
            key: "pending",
            label: "Menunggu",
            value: `${summary.pending} (${summary.pendingPct}%)`,
            dotClass: "bg-[#e5a01d]",
        },
        {
            key: "revision",
            label: "Perbaikan",
            value: `${summary.revision} (${summary.revisionPct}%)`,
            dotClass: "bg-[#e15241]",
        },
    ] as const;

    return (
        <ReportsSectionCard title="Statistik Status Pendaftaran" badge={`${summary.total} Masjid`}>
            <div className="h-[240px] w-full min-w-0">
                {isMounted ? (
                    <ResponsiveContainer width="100%" height={240} minWidth={0} minHeight={240}>
                        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={[...radarData]}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis dataKey="status" tick={{ fontSize: 11, fill: "#475569" }} />
                            <PolarRadiusAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                            <Radar
                                name="Jumlah Masjid"
                                dataKey="count"
                                stroke="#16734f"
                                fill="#16734f"
                                fillOpacity={0.28}
                                strokeWidth={2}
                            />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: "10px",
                                    borderColor: "#e2e8f0",
                                    fontSize: "12px",
                                }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                ) : null}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#e2e8f0] pt-3 text-xs sm:grid-cols-3">
                {legendItems.map((item) => (
                    <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#f8fafc] px-2.5 py-1.5"
                    >
                        <span className="flex items-center gap-1.5 text-[#475569]">
                            <span className={`h-2 w-2 shrink-0 rounded-full ${item.dotClass}`} aria-hidden="true" />
                            <span>{item.label}</span>
                        </span>
                        <span className="tabular-nums font-bold text-[#172b24]">{item.value}</span>
                    </div>
                ))}
            </div>
        </ReportsSectionCard>
    );
}