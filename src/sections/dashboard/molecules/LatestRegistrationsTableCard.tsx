"use client";

import { ArrowRight, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import { AccountStatus } from "@/libs/enums";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import { Button } from "@/shared-ui/components/Button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeaderCell,
    TableRow,
} from "@/shared-ui/components/Table";

interface LatestRegistrationsTableCardProps {
    readonly registrations: AdminDashboardStatsDTO["latestRegistrations"];
}

function formatRegistrationDate(raw: Date | string): string {
    const date = raw instanceof Date ? raw : new Date(raw);
    if (Number.isNaN(date.getTime())) {
        return "-";
    }
    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

function getStatusBadge(status: string): {
    readonly label: string;
    readonly className: string;
} {
    switch (status) {
        case AccountStatus.AKTIF:
            return {
                label: "Aktif",
                className: "bg-[#ecfdf5] text-[#15803d] border border-[#bbf7d0]",
            };
        case AccountStatus.MENUNGGU_PERSETUJUAN:
            return {
                label: "Menunggu Persetujuan",
                className: "bg-[#fef3c7] text-[#b45309] border border-[#fde68a]",
            };
        case AccountStatus.MENUNGGU_VERIFIKASI_EMAIL:
            return {
                label: "Menunggu Verifikasi Email",
                className: "bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]",
            };
        case AccountStatus.DITOLAK:
            return {
                label: "Ditolak",
                className: "bg-[#fef2f2] text-[#b91c1c] border border-[#fecaca]",
            };
        case AccountStatus.NONAKTIF:
            return {
                label: "Nonaktif",
                className: "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]",
            };
        default:
            return {
                label: status,
                className: "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]",
            };
    }
}

export function LatestRegistrationsTableCard({
    registrations,
}: LatestRegistrationsTableCardProps) {
    const router = useRouter();

    const handleNavigateVerifications = () => {
        router.push(APP_ROUTES.DASHBOARD_VERIFICATIONS);
    };

    return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <FileText
                        className="h-4 w-4 text-[#16734f]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    <h2 className="text-base font-bold text-[#172b24]">
                        Pendaftaran Terbaru
                    </h2>
                </div>

                <Button
                    type="button"
                    variant="label"
                    color="primary"
                    size="sm"
                    rightIcon={ArrowRight}
                    onClick={handleNavigateVerifications}
                    className="min-h-11 bg-[#eaf5ef] text-xs font-semibold text-[#064d36] hover:bg-[#d7ece1]"
                >
                    Lihat Semua Pendaftaran
                </Button>
            </div>

            <Table variant="plain">
                <TableHead>
                    <TableRow className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold text-[#64748b]">
                        <TableHeaderCell className="w-12 px-3 py-2.5">No.</TableHeaderCell>
                        <TableHeaderCell className="px-3 py-2.5">Nama Pengurus</TableHeaderCell>
                        <TableHeaderCell className="px-3 py-2.5">Nama Masjid</TableHeaderCell>
                        <TableHeaderCell className="px-3 py-2.5">Kecamatan</TableHeaderCell>
                        <TableHeaderCell className="px-3 py-2.5">Tanggal Daftar</TableHeaderCell>
                        <TableHeaderCell className="px-3 py-2.5">Status</TableHeaderCell>
                    </TableRow>
                </TableHead>
                <TableBody className="divide-y divide-[#f1f5f9]">
                    {registrations.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="px-3 py-6 text-center text-xs text-[#64748b]">
                                Belum ada pendaftaran akun terbaru.
                            </TableCell>
                        </TableRow>
                    ) : (
                        registrations.map((reg, index) => {
                            const badge = getStatusBadge(reg.status);
                            return (
                                <TableRow key={reg.userId} className="hover:bg-[#f8fafc]">
                                    <TableCell className="tabular-nums px-3 py-3 text-xs text-[#64748b]">
                                        {index + 1}
                                    </TableCell>
                                    <TableCell className="px-3 py-3 font-medium text-[#172b24]">
                                        {reg.name}
                                    </TableCell>
                                    <TableCell className="px-3 py-3 text-[#475569]">
                                        {reg.mosqueName ?? "-"}
                                    </TableCell>
                                    <TableCell className="px-3 py-3 text-[#475569]">
                                        {reg.districtName ?? "-"}
                                    </TableCell>
                                    <TableCell className="tabular-nums px-3 py-3 text-xs text-[#64748b]">
                                        {formatRegistrationDate(reg.createdAt)}
                                    </TableCell>
                                    <TableCell className="px-3 py-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                                        >
                                            {badge.label}
                                        </span>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    )}
                </TableBody>
            </Table>
        </section>
    );
}