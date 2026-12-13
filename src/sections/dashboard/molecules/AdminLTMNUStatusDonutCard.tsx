"use client";

import { BarChart3 } from "lucide-react";
import { useMemo } from "react";
import { Pie, PieChart, type PieSectorDataItem, Sector, Tooltip } from "recharts";

interface AdminLTMNUStatusDonutCardProps {
    readonly total: number;
    readonly verifiedCount: number;
    readonly pendingCount: number;
    readonly revisionCount: number;
}

interface DonutSliceItem {
    readonly key: string;
    readonly label: string;
    readonly count: number;
    readonly pct: number;
    readonly fill: string;
}

const DONUT_COLORS = {
    verified: "#168a4c",
    pending: "#e5a01d",
    revision: "#e15241",
    empty: "#e2e8f0",
} as const;

function toPercentage(value: number, total: number): number {
    return total > 0 ? Math.round((value / total) * 100) : 0;
}

function renderDonutShape(props: PieSectorDataItem) {
    const { key: _sectorKey, ...restProps } = props as PieSectorDataItem & {
        key?: string | number;
    };
    const payload = restProps.payload as DonutSliceItem | undefined;
    return <Sector {...restProps} fill={payload?.fill ?? DONUT_COLORS.empty} stroke="none" />;
}

export function AdminLTMNUStatusDonutCard({
    total,
    verifiedCount,
    pendingCount,
    revisionCount,
}: AdminLTMNUStatusDonutCardProps) {
    const legendItems = useMemo<readonly DonutSliceItem[]>(
        () => [
            {
                key: "verified",
                label: "Terverifikasi",
                count: verifiedCount,
                pct: toPercentage(verifiedCount, total),
                fill: DONUT_COLORS.verified,
            },
            {
                key: "pending",
                label: "Menunggu Verifikasi",
                count: pendingCount,
                pct: toPercentage(pendingCount, total),
                fill: DONUT_COLORS.pending,
            },
            {
                key: "revision",
                label: "Perlu Perbaikan",
                count: revisionCount,
                pct: toPercentage(revisionCount, total),
                fill: DONUT_COLORS.revision,
            },
        ],
        [total, verifiedCount, pendingCount, revisionCount],
    );

    const pieData: readonly DonutSliceItem[] = useMemo(() => {
        if (total <= 0) {
            return [
                {
                    key: "empty",
                    label: "Belum Ada Data",
                    count: 1,
                    pct: 0,
                    fill: DONUT_COLORS.empty,
                },
            ];
        }
        return legendItems.filter((item) => item.count > 0);
    }, [legendItems, total]);

    return (
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
                <h2 className="text-base font-bold text-[#172b24]">Status Pendataan Masjid</h2>
            </div>

            <div className="flex flex-col items-center gap-6 sm:flex-row">
                <div className="relative h-40 w-40 shrink-0">
                    <PieChart width={160} height={160}>
                        <Pie
                            data={[...pieData]}
                            dataKey="count"
                            nameKey="label"
                            cx="50%"
                            cy="50%"
                            innerRadius={48}
                            outerRadius={72}
                            strokeWidth={0}
                            shape={renderDonutShape}
                            isAnimationActive={false}
                        />
                        {total > 0 ? <Tooltip /> : null}
                    </PieChart>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="tabular-nums text-xl font-bold text-[#172b24]">{total}</span>
                        <span className="text-[11px] font-medium text-[#64748b]">Masjid</span>
                    </div>
                </div>

                <div className="flex w-full flex-col gap-2.5 text-xs">
                    {legendItems.map((item) => (
                        <div key={item.key} className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 text-[#475569]">
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: item.fill }}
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