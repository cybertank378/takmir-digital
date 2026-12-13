"use client";

import { MapPin } from "lucide-react";
import { useMemo } from "react";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeaderCell,
    TableRow,
} from "@/shared-ui/components/Table";

interface DistrictRecapTableCardProps {
    readonly districtRecap: AdminDashboardStatsDTO["districtRecap"];
}

export function DistrictRecapTableCard({
    districtRecap,
}: DistrictRecapTableCardProps) {
    const sortedDistricts = useMemo(
        () => [...districtRecap].sort((a, b) => b.totalMosques - a.totalMosques),
        [districtRecap],
    );

    return (
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-7">
            <div className="mb-4 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
                <h2 className="text-base font-bold text-[#172b24]">
                    Rekapitulasi Masjid per Kecamatan
                </h2>
            </div>

            <Table variant="plain">
                <TableHead>
                    <TableRow className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold text-[#64748b]">
                        <TableHeaderCell className="w-14 px-3 py-2.5">No.</TableHeaderCell>
                        <TableHeaderCell className="px-3 py-2.5">Kecamatan</TableHeaderCell>
                        <TableHeaderCell className="px-3 py-2.5 text-right">
                            Jumlah Masjid
                        </TableHeaderCell>
                    </TableRow>
                </TableHead>
                <TableBody className="divide-y divide-[#f1f5f9]">
                    {sortedDistricts.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={3} className="px-3 py-6 text-center text-xs text-[#64748b]">
                                Belum ada data rekapitulasi kecamatan.
                            </TableCell>
                        </TableRow>
                    ) : (
                        sortedDistricts.map((row, index) => (
                            <TableRow key={row.districtCode} className="hover:bg-[#f8fafc]">
                                <TableCell className="tabular-nums px-3 py-2.5 text-xs text-[#64748b]">
                                    {index + 1}
                                </TableCell>
                                <TableCell className="px-3 py-2.5 font-medium text-[#172b24]">
                                    {row.districtName}
                                </TableCell>
                                <TableCell className="tabular-nums px-3 py-2.5 text-right font-semibold text-[#172b24]">
                                    {row.totalMosques}
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}