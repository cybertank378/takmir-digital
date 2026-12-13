"use client";

import { PieChart as PieChartIcon } from "lucide-react";
import { Cell, Pie, PieChart, Tooltip } from "recharts";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";

interface StatusPendataanDonutCardProps {
    readonly metrics: AdminDashboardStatsDTO["metrics"];
}

const DONUT_COLORS = {
    verified: "#168a4c",
    pending: "#e5a01d",
    notFilled: "#e15241",
    empty: "#e2e8f0",
} as const;

export function StatusPendataanDonutCard({
    metrics,
}: StatusPendataanDonutCardProps) {
    const total = metrics.totalMosques;
    const pct = (value: number) => (total > 0 ? Math.round((value / total) * 100) : 0);

    const legendItems = [
        {
            key: "verified",
            label: "Terverifikasi",
            count: metrics.verifiedCount,
            pct: pct(metrics.verifiedCount),
            color: DONUT_COLORS.verified,
        },
        {
            key: "pending",
            label: "Menunggu Persetujuan",
            count: metrics.pendingApprovalCount,
            pct: pct(metrics.pendingApprovalCount),
            color: DONUT_COLORS.pending,
        },
        {
            key: "notFilled",
            label: "Belum Mengisi",
            count: metrics.notFilledCount,
            pct: pct(metrics.notFilledCount),
            color: DONUT_COLORS.notFilled,
        },
    ] as const;

    const pieData =
        total > 0
            ? legendItems.filter((item) => item.count > 0)
            : [
                {
                    key: "empty",
                    label: "Belum Ada Data",
                    count: 1,
                    pct: 0,
                    color: DONUT_COLORS.empty,
                },
            ];

    return (
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
                <PieChartIcon
                    className="h-4 w-4 text-[#16734f]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
                <h2 className="text-base font-bold text-[#172b24]">
                    Statistik Status Pendataan
                </h2>
            </div>

            <div className="flex flex-col items-center gap-5 sm:flex-row">
                <div className="relative h-40 w-40 shrink-0">
                    <PieChart width={160} height={160}>
                        <Pie
                            data={pieData}
                            dataKey="count"
                            nameKey="label"
                            cx="50%"
                            cy="50%"
                            innerRadius={48}
                            outerRadius={72}
                            strokeWidth={0}
                            isAnimationActive={false}
                        >
                            {pieData.map((entry) => (
                                <Cell key={entry.key} fill={entry.color} />
                            ))}
                        </Pie>
                        {total > 0 ? <Tooltip /> : null}
                    </PieChart>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="tabular-nums text-xl font-bold text-[#172b24]">
                            {total}
                        </span>
                        <span className="text-[11px] font-medium text-[#64748b]">Masjid</span>
                    </div>
                </div>

                <div className="flex w-full flex-col gap-2.5 text-xs">
                    {legendItems.map((item) => (
                        <div key={item.key} className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 text-[#475569]">
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: item.color }}
                                    aria-hidden="true"
                                />
                                <span>{item.label}</span>
                            </span>
                            <span className="tabular-nums font-bold text-[#172b24]">
                                {item.count} ({item.pct}%)
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}