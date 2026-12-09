"use client";

import { BarChart3, PieChart } from "lucide-react";
import { useMemo } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import type {
    CompletionStatItem,
    DistrictRecapItem,
} from "@/sections/approvals/utils/approvalsHelpers";

interface ApprovalsAnalyticsRowProps {
    readonly totalMosques: number;
    readonly districtRecap: readonly DistrictRecapItem[];
    readonly completionStats: readonly CompletionStatItem[];
    readonly onToggleDistrictFilter: (districtName: string) => void;
}

export function ApprovalsAnalyticsRow({
    totalMosques,
    districtRecap,
    completionStats,
    onToggleDistrictFilter,
}: ApprovalsAnalyticsRowProps) {
    const donutRadius = 42;
    const donutCircumference = 2 * Math.PI * donutRadius;

    const donutSegments = useMemo(() => {
        let cumulativeOffset = 0;
        return completionStats.map((item) => {
            const fraction = totalMosques > 0 ? item.count / totalMosques : 0;
            const strokeLength = fraction * donutCircumference;
            const segment = {
                ...item,
                strokeDasharray: `${strokeLength} ${donutCircumference - strokeLength}`,
                strokeDashoffset: -cumulativeOffset,
            };
            cumulativeOffset += strokeLength;
            return segment;
        });
    }, [completionStats, donutCircumference, totalMosques]);

    return (
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-[#16734f]" strokeWidth={2} aria-hidden="true" />
                        <h2 className="text-base font-bold text-[#172b24]">
                            Rekapitulasi Masjid per Kecamatan
                        </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#64748b]">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-xs bg-[#16734f]" />
                            Terverifikasi
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-xs bg-[#f59e0b]" />
                            Menunggu
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-xs bg-[#ef4444]" />
                            Revisi/Ditolak
                        </span>
                    </div>
                </div>

                {districtRecap.length === 0 ? (
                    <p className="mt-4 text-sm text-[#64748b]">Belum ada data kecamatan.</p>
                ) : (
                    <div
                        className="mt-4 w-full"
                        style={{ height: Math.max(240, districtRecap.length * 36) }}
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={[...districtRecap]}
                                layout="vertical"
                                margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                                onClick={(state) => {
                                    if (typeof state?.activeLabel === "string") {
                                        onToggleDistrictFilter(state.activeLabel);
                                    }
                                }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                                <XAxis
                                    type="number"
                                    allowDecimals={false}
                                    tick={{ fontSize: 11, fill: "#64748b" }}
                                    axisLine={{ stroke: "#e2e8f0" }}
                                    tickLine={false}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="districtName"
                                    width={120}
                                    tick={{ fontSize: 11, fill: "#172b24", fontWeight: 500 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    cursor={{ fill: "#f8fafc" }}
                                    contentStyle={{
                                        borderRadius: "12px",
                                        border: "1px solid #e2e8f0",
                                        fontSize: "12px",
                                    }}
                                />
                                <Bar
                                    dataKey="verified"
                                    name="Terverifikasi"
                                    stackId="a"
                                    fill="#16734f"
                                    barSize={18}
                                    className="cursor-pointer"
                                />
                                <Bar
                                    dataKey="waiting"
                                    name="Menunggu"
                                    stackId="a"
                                    fill="#f59e0b"
                                    barSize={18}
                                    className="cursor-pointer"
                                />
                                <Bar
                                    dataKey="attention"
                                    name="Revisi/Ditolak"
                                    stackId="a"
                                    fill="#ef4444"
                                    radius={[0, 4, 4, 0]}
                                    barSize={18}
                                    className="cursor-pointer"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-4">
                <div className="flex items-center gap-2">
                    <PieChart className="h-4 w-4 text-[#16734f]" strokeWidth={2} aria-hidden="true" />
                    <h2 className="text-base font-bold text-[#172b24]">Statistik Status Pendataan</h2>
                </div>

                <div className="my-4 flex items-center justify-center">
                    <div className="relative h-36 w-36">
                        <svg className="h-36 w-36 -rotate-90" viewBox="0 0 110 110" aria-hidden="true">
                            <circle
                                cx="55"
                                cy="55"
                                r={donutRadius}
                                fill="none"
                                stroke="#f1f5f9"
                                strokeWidth="14"
                            />
                            {totalMosques > 0
                                ? donutSegments.map((segment) => (
                                    <circle
                                        key={segment.status}
                                        cx="55"
                                        cy="55"
                                        r={donutRadius}
                                        fill="none"
                                        stroke={segment.color}
                                        strokeWidth="14"
                                        strokeDasharray={segment.strokeDasharray}
                                        strokeDashoffset={segment.strokeDashoffset}
                                    />
                                ))
                                : null}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="tabular-nums text-2xl font-bold text-[#172b24]">
                                {totalMosques}
                            </span>
                            <span className="text-[11px] font-medium text-[#64748b]">Total Masjid</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-2 border-t border-[#e2e8f0] pt-3">
                    {completionStats.map((item) => (
                        <div key={item.status} className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-2 text-[#475569]">
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: item.color }}
                                />
                                {item.label}
                            </span>
                            <span className="tabular-nums font-semibold text-[#172b24]">
                                {item.count}{" "}
                                <span className="font-normal text-[#64748b]">({item.percentage}%)</span>
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}