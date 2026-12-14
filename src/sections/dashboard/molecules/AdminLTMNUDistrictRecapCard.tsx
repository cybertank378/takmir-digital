"use client";

import { MapPin } from "lucide-react";
import { useMemo } from "react";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";

interface AdminLTMNUDistrictRecapCardProps {
    readonly districtRecap: AdminDashboardStatsDTO["districtRecap"];
}

export function AdminLTMNUDistrictRecapCard({ districtRecap }: AdminLTMNUDistrictRecapCardProps) {
    const districtBars = useMemo(() => {
        const sorted = [...districtRecap].sort((a, b) => b.totalMosques - a.totalMosques);
        const nonZero = sorted.filter((item) => item.totalMosques > 0);
        return nonZero.length > 0 ? nonZero : sorted.slice(0, 5);
    }, [districtRecap]);

    const maxDistrictTotal = Math.max(1, ...districtBars.map((d) => d.totalMosques));

    return (
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
                <h2 className="text-base font-bold text-[#172b24]">Sebaran Masjid per Kecamatan</h2>
            </div>

            <div className="space-y-3">
                {districtBars.map((d) => {
                    const widthPct = Math.round((d.totalMosques / maxDistrictTotal) * 100);
                    return (
                        <div key={d.districtCode} className="grid grid-cols-12 items-center gap-3 text-xs">
                            <span className="col-span-4 truncate font-medium text-[#475569]">
                                {d.districtName}
                            </span>
                            <div className="col-span-7 h-2.5 overflow-hidden rounded-full bg-[#e2e8f0]">
                                <div
                                    className="h-full rounded-full bg-[#168a4c] transition-all"
                                    style={{ width: `${widthPct}%` }}
                                />
                            </div>
                            <span className="tabular-nums col-span-1 text-right font-semibold text-[#172b24]">
                                {d.totalMosques}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}