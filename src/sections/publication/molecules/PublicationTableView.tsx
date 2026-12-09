"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import type { PublicationStatus } from "@/libs/enums";
import type { PublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import {
    getPublicationEvidenceUrl,
    type PublicationPaginationMeta,
} from "@/modules/publication/presentation/hooks/usePublicationApi";
import {
    PublicationSlaBadge,
    PublicationStatusBadge,
} from "@/sections/publication/atoms/PublicationStatusBadge";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import Pagination from "@/shared-ui/components/Pagination";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeaderCell,
    TableRow,
} from "@/shared-ui/components/Table";

interface PublicationTableViewProps {
    readonly items: readonly PublicationResponseDTO[];
    readonly pagination: PublicationPaginationMeta;
    readonly isLoading: boolean;
    readonly isSuperAdmin: boolean;
    readonly search: string;
    readonly statusFilter: PublicationStatus | "";
    readonly overdueOnly: boolean;
    readonly onSearchChange: (value: string) => void;
    readonly onStatusFilterChange: (value: PublicationStatus | "") => void;
    readonly onOverdueOnlyChange: (value: boolean) => void;
    readonly onPageChange: (page: number) => void;
    readonly onInspectPublication?: (item: PublicationResponseDTO) => void;
    readonly onSelectPublication?: (item: PublicationResponseDTO) => void;
}

const STATUS_TABS: readonly {
    readonly value: PublicationStatus | "";
    readonly label: string;
}[] = [
        { value: "", label: "Semua" },
        { value: "MENUNGGU_PERSETUJUAN", label: "Menunggu Validasi" },
        { value: "DISETUJUI", label: "Disetujui" },
        { value: "DITOLAK", label: "Ditolak" },
    ];

function formatDateTime(isoString: string): string {
    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(isoString));
}

export function PublicationTableView({
    items,
    pagination,
    isLoading,
    isSuperAdmin,
    search,
    statusFilter,
    overdueOnly,
    onSearchChange,
    onStatusFilterChange,
    onOverdueOnlyChange,
    onPageChange,
    onInspectPublication,
    onSelectPublication,
}: PublicationTableViewProps) {
    const router = useRouter();

    const handleInspectClick = (item: PublicationResponseDTO) => {
        const handler = onInspectPublication ?? onSelectPublication;
        if (handler) {
            handler(item);
            return;
        }
        router.push(`/dashboard/publication-request/${encodeURIComponent(item.id)}`);
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            {/* Filter Toolbar */}
            <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                    {STATUS_TABS.map((tab) => {
                        const active = !overdueOnly && statusFilter === tab.value;
                        return (
                            <Button
                                key={tab.label}
                                type="button"
                                size="sm"
                                variant={active ? "filled" : "label"}
                                color={active ? "primary" : "secondary"}
                                onClick={() => {
                                    onOverdueOnlyChange(false);
                                    onStatusFilterChange(tab.value);
                                }}
                            >
                                {tab.label}
                            </Button>
                        );
                    })}

                    <Button
                        type="button"
                        size="sm"
                        variant={overdueOnly ? "filled" : "outline"}
                        color="error"
                        onClick={() => onOverdueOnlyChange(!overdueOnly)}
                    >
                        Lewat SLA 24 Jam
                    </Button>
                </div>

                <div className="relative w-full lg:w-80">
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Cari masjid, kode LTMNU, pengaju..."
                        className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                </div>
            </div>

            {/* Table Content */}
            <div className="p-5">
                <Table>
                    <TableHead className="h-12 bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <TableRow className="hover:bg-transparent">
                            <TableHeaderCell>Masjid / Musholla</TableHeaderCell>
                            <TableHeaderCell>Pengaju &amp; Waktu</TableHeaderCell>
                            <TableHeaderCell>Bukti &amp; Kronologi</TableHeaderCell>
                            <TableHeaderCell>Status &amp; SLA 24 Jam</TableHeaderCell>
                            <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {isLoading ? (
                            <TableRow className="hover:bg-transparent">
                                <TableCell
                                    colSpan={5}
                                    className="py-12 text-center text-sm text-slate-500"
                                >
                                    Memuat data pengajuan publikasi...
                                </TableCell>
                            </TableRow>
                        ) : items.length === 0 ? (
                            <TableRow className="hover:bg-transparent">
                                <TableCell colSpan={5} className="whitespace-normal py-12 text-center">
                                    <p className="text-sm font-semibold text-slate-700">
                                        Belum ada data pengajuan publikasi
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Ubah filter pencarian atau buat pengajuan publikasi baru dari masjid yang telah terverifikasi.
                                    </p>
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((item) => {
                                const needsAction =
                                    isSuperAdmin && item.status === "MENUNGGU_PERSETUJUAN";

                                return (
                                    <TableRow key={item.id}>
                                        <TableCell className="align-top">
                                            <p className="font-semibold text-slate-900">
                                                {item.mosqueName}
                                            </p>
                                            <span className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-emerald-700">
                                                {item.mosqueLtmnuCode}
                                            </span>
                                        </TableCell>

                                        <TableCell className="align-top">
                                            <p className="font-medium text-slate-800">
                                                {item.submittedByName}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                Diajukan: {formatDateTime(item.submittedAt)}
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                Batas SLA: {formatDateTime(item.slaDueAt)}
                                            </p>
                                        </TableCell>

                                        <TableCell className="max-w-xs whitespace-normal align-top">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <Badge color="secondary" variant="soft">
                                                    {item.evidences.length} Foto Bukti
                                                </Badge>
                                                {item.evidences.map((evidence, idx) => (
                                                    <img
                                                        key={evidence.id || `${item.id}-thumb-${idx}`}
                                                        src={getPublicationEvidenceUrl(evidence.id)}
                                                        alt={evidence.fileName || `Thumbnail bukti ${idx + 1}`}
                                                        className="h-9 w-9 rounded-md border border-slate-200 object-cover"
                                                    />
                                                ))}
                                            </div>
                                            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                                                {item.chronology}
                                            </p>
                                        </TableCell>

                                        <TableCell className="align-top">
                                            <div className="flex flex-col items-start gap-1.5">
                                                <PublicationStatusBadge status={item.status} />
                                                <PublicationSlaBadge
                                                    slaState={item.slaState}
                                                    remainingHours={item.remainingHours}
                                                />
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-right align-top">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={needsAction ? "filled" : "outline"}
                                                color={needsAction ? "primary" : "secondary"}
                                                onClick={() => handleInspectClick(item)}
                                            >
                                                Periksa Pengajuan
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Footer */}
            <div className="border-t border-slate-200 bg-slate-50/60 px-5 py-2.5">
                <Pagination
                    currentPage={pagination.page}
                    totalItems={pagination.total}
                    itemsPerPage={pagination.limit}
                    onPageChangeAction={onPageChange}
                />
            </div>
        </div>
    );
}