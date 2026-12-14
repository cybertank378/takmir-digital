"use client";

import { ArrowRight, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import { AccountStatus } from "@/libs/enums";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeaderCell,
    TableRow,
} from "@/shared-ui/components/Table";
import Button from "@/shared-ui/components/Button";

interface AdminLTMNURecentRegistrationsCardProps {
    readonly registrations: AdminDashboardStatsDTO["latestRegistrations"];
}

const STATUS_BADGE_MAP: Record<string, { readonly label: string; readonly className: string }> = {
    [AccountStatus.AKTIF]: {
        label: "Aktif",
        className: "bg-[#ecfdf5] text-[#15803d] border border-[#bbf7d0]",
    },
    [AccountStatus.MENUNGGU_PERSETUJUAN]: {
        label: "Menunggu Verifikasi",
        className: "bg-[#fef3c7] text-[#b45309] border border-[#fde68a]",
    },
    [AccountStatus.MENUNGGU_VERIFIKASI_EMAIL]: {
        label: "Menunggu Email",
        className: "bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]",
    },
    [AccountStatus.DITOLAK]: {
        label: "Perlu Perbaikan",
        className: "bg-[#fef2f2] text-[#b91c1c] border border-[#fecaca]",
    },
    [AccountStatus.NONAKTIF]: {
        label: "Nonaktif",
        className: "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]",
    },
};

const DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});

function formatRegistrationDate(raw: Date | string): string {
    const date = raw instanceof Date ? raw : new Date(raw);
    return Number.isNaN(date.getTime()) ? "-" : DATE_FORMATTER.format(date);
}

function getStatusBadge(status: string) {
    return (
        STATUS_BADGE_MAP[status] ?? {
            label: status,
            className: "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]",
        }
    );
}

export function AdminLTMNURecentRegistrationsCard({
    registrations,
}: AdminLTMNURecentRegistrationsCardProps) {
    const router = useRouter();

    const handleViewAll = () => {
        router.push(APP_ROUTES.DASHBOARD_VERIFICATIONS);
    };

    return (
        <div className="flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-7">
            <div>
                <div className="mb-4 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
                    <h2 className="text-base font-bold text-[#172b24]">Pendaftaran Terbaru</h2>
                </div>

                <Table wrapperClassName="rounded-xl border-[#e2e8f0]">
                    <TableHead className="h-auto border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold text-[#64748b]">
                        <TableRow className="border-b-0 even:bg-transparent hover:bg-transparent">
                            <TableHeaderCell className="px-3 py-2.5 text-xs font-semibold text-[#64748b]">
                                Nama Masjid
                            </TableHeaderCell>
                            <TableHeaderCell className="px-3 py-2.5 text-xs font-semibold text-[#64748b]">
                                Kecamatan
                            </TableHeaderCell>
                            <TableHeaderCell className="px-3 py-2.5 text-xs font-semibold text-[#64748b]">
                                Tanggal Daftar
                            </TableHeaderCell>
                            <TableHeaderCell className="px-3 py-2.5 text-xs font-semibold text-[#64748b]">
                                Status
                            </TableHeaderCell>
                        </TableRow>
                    </TableHead>
                    <TableBody className="divide-y divide-[#f1f5f9]">
                        {registrations.length === 0 ? (
                            <TableRow className="even:bg-transparent hover:bg-transparent">
                                <TableCell colSpan={4} className="px-3 py-6 text-center text-xs text-[#64748b]">
                                    Belum ada pendaftaran terbaru.
                                </TableCell>
                            </TableRow>
                        ) : (
                            registrations.map((reg) => {
                                const badge = getStatusBadge(reg.status);
                                return (
                                    <TableRow key={reg.userId} className="even:bg-transparent hover:bg-[#f8fafc]">
                                        <TableCell className="px-3 py-3 font-medium text-[#172b24]">
                                            {reg.mosqueName ?? reg.name}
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
            </div>

            <div className="mt-4">
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleViewAll}
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
                    className="min-h-11 rounded-lg bg-[#eaf5ef] px-3.5 py-2 text-xs font-semibold text-[#064d36] hover:bg-[#d7ece1]"
                >
                    Lihat Semua Pendaftaran
                </Button>
            </div>
        </div>
    );
}