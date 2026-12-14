"use client";

import { ChevronLeft, ChevronRight, Eye, Search } from "lucide-react";
import type {
    PaginatedRegistrationsDTO,
    PendingRegistrationDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
    buildRegistrationPageNumbers,
    getRegistrationStatusBadge,
} from "@/sections/verifications/utils/registrationVerificationHelpers";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { SelectField } from "@/shared-ui/components/SelectField";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeaderCell,
    TableRow,
} from "@/shared-ui/components/Table";
import TextField from "@/shared-ui/components/TextField";

interface RegistrationQueueCardProps {
    readonly data: PaginatedRegistrationsDTO;
    readonly search: string;
    readonly statusFilter: string;
    readonly isLoadingList: boolean;
    readonly onSearchChange: (value: string) => void;
    readonly onStatusFilterChange: (value: string) => void;
    readonly onPageSizeChange: (size: number) => void;
    readonly onPageChange: (page: number) => void;
    readonly onInspectItem: (item: PendingRegistrationDTO) => void;
}

export function RegistrationQueueCard({
    data,
    search,
    statusFilter,
    isLoadingList,
    onSearchChange,
    onStatusFilterChange,
    onPageSizeChange,
    onPageChange,
    onInspectItem,
}: RegistrationQueueCardProps) {
    const startIndex = data.total === 0 ? 0 : (data.page - 1) * data.pageSize + 1;
    const endIndex = Math.min(data.page * data.pageSize, data.total);
    const pageNumbers = buildRegistrationPageNumbers(data.page, data.totalPages);

    return (
        <Card
            title="Daftar Antrian Pendaftaran Akun Pengurus"
            subtitle="Gunakan pencarian, filter status, dan paginasi untuk meninjau pendaftaran pengurus masjid."
        >
            <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="relative md:col-span-6">
                    <TextField
                        label="Cari Pendaftar atau Masjid"
                        placeholder="Nama, email, username, masjid, atau kode LTMNU..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                    />
                    <Search
                        className="pointer-events-none absolute right-3 bottom-3 h-4 w-4 text-[#64748b]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                </div>

                <div className="md:col-span-3">
                    <SelectField
                        label="Filter Status"
                        value={statusFilter}
                        onChange={(e) => onStatusFilterChange(e.target.value)}
                        options={[
                            { value: "ALL", label: "Semua Status" },
                            { value: "MENUNGGU_PERSETUJUAN", label: "Menunggu Verifikasi" },
                            { value: "AKTIF", label: "Aktif" },
                            { value: "DITOLAK", label: "Ditolak" },
                        ]}
                    />
                </div>

                <div className="md:col-span-3">
                    <SelectField
                        label="Tampilkan per Halaman"
                        value={String(data.pageSize)}
                        onChange={(e) => onPageSizeChange(Number(e.target.value))}
                        options={[
                            { value: "10", label: "10 baris / halaman" },
                            { value: "20", label: "20 baris / halaman" },
                            { value: "50", label: "50 baris / halaman" },
                        ]}
                    />
                </div>
            </div>

            <Table>
                <TableHead>
                    <TableRow>
                        <TableHeaderCell>Pengurus</TableHeaderCell>
                        <TableHeaderCell>Masjid / Musholla</TableHeaderCell>
                        <TableHeaderCell>Wilayah</TableHeaderCell>
                        <TableHeaderCell>Status</TableHeaderCell>
                        <TableHeaderCell>Tanggal Daftar</TableHeaderCell>
                        <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {isLoadingList ? (
                        <TableRow>
                            <TableCell colSpan={6} className="py-10 text-center text-sm text-[#64748b]">
                                Memuat data pendaftaran...
                            </TableCell>
                        </TableRow>
                    ) : data.items.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="py-10 text-center text-sm text-[#64748b]">
                                Tidak ada pendaftaran yang cocok dengan filter atau pencarian saat ini.
                            </TableCell>
                        </TableRow>
                    ) : (
                        data.items.map((item) => {
                            const badge = getRegistrationStatusBadge(item.status);
                            return (
                                <TableRow key={item.userId}>
                                    <TableCell>
                                        <p className="font-semibold text-[#172b24]">{item.name}</p>
                                        <p className="text-xs text-[#64748b]">
                                            @{item.username} · {item.email}
                                        </p>
                                    </TableCell>
                                    <TableCell>
                                        {item.mosque ? (
                                            <div>
                                                <p className="font-medium text-[#172b24]">{item.mosque.name}</p>
                                                <p className="text-xs text-[#16734f]">
                                                    {item.mosque.type} · {item.mosque.ltmnuCode}
                                                </p>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-[#64748b]">Belum terhubung</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-xs text-[#475569]">
                                        {item.mosque
                                            ? `${item.mosque.districtName} / ${item.mosque.subDistrictName}`
                                            : "-"}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={badge.variant}>{badge.label}</Badge>
                                    </TableCell>
                                    <TableCell
                                        suppressHydrationWarning
                                        className="tabular-nums text-xs text-[#64748b]"
                                    >
                                        {new Date(item.createdAt).toLocaleDateString("id-ID", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            timeZone: "Asia/Jakarta",
                                        })}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => onInspectItem(item)}
                                            leftIcon={<Eye className="h-3.5 w-3.5" strokeWidth={1.75} />}
                                        >
                                            Tinjau
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    )}
                </TableBody>
            </Table>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="tabular-nums text-xs text-[#64748b]">
                    Menampilkan <strong>{startIndex}</strong>-<strong>{endIndex}</strong> dari{" "}
                    <strong>{data.total}</strong> pendaftar
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={data.page <= 1 || isLoadingList}
                        onClick={() => onPageChange(Math.max(1, data.page - 1))}
                        leftIcon={<ChevronLeft className="h-4 w-4" strokeWidth={1.75} />}
                    >
                        Sebelumnya
                    </Button>

                    {pageNumbers.map((pageNum) => (
                        <Button
                            key={pageNum}
                            type="button"
                            variant={pageNum === data.page ? "primary" : "outline"}
                            disabled={isLoadingList}
                            onClick={() => onPageChange(pageNum)}
                            className="tabular-nums min-h-11 min-w-11 px-3 text-xs font-bold"
                        >
                            {pageNum}
                        </Button>
                    ))}

                    <Button
                        type="button"
                        variant="outline"
                        disabled={data.page >= data.totalPages || isLoadingList}
                        onClick={() => onPageChange(Math.min(data.totalPages, data.page + 1))}
                    >
                        <span>Berikutnya</span>
                        <ChevronRight className="ml-1 h-4 w-4" strokeWidth={1.75} />
                    </Button>
                </div>
            </div>
        </Card>
    );
}