"use client";

import { Eye, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import type { PapanisasiStatus } from "@/libs/enums";
import type { PapanisasiResponseDTO } from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import { PapanisasiStatusBadge } from "@/sections/papanisasi/atoms/PapanisasiStatusBadge";
import { Button } from "@/shared-ui/components/Button";
import Pagination from "@/shared-ui/components/Pagination";
import SearchField from "@/shared-ui/components/SearchField";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface PapanisasiTableViewProps {
  readonly items: readonly PapanisasiResponseDTO[];
  readonly pagination: {
    readonly page: number;
    readonly limit: number;
    readonly total: number;
    readonly totalPages: number;
  };
  readonly isLoading: boolean;
  readonly isSuperAdmin: boolean;
  readonly search: string;
  readonly statusFilter: PapanisasiStatus | "";
  readonly onSearchChange: (value: string) => void;
  readonly onStatusFilterChange: (value: PapanisasiStatus | "") => void;
  readonly onPageChange: (page: number) => void;
  readonly onInspect: (item: PapanisasiResponseDTO) => void;
}

const STATUS_TABS: readonly {
  readonly label: string;
  readonly value: PapanisasiStatus | "";
}[] = [
  { label: "Semua", value: "" },
  { label: "Menunggu", value: "MENUNGGU_PERSETUJUAN" },
  { label: "Disetujui", value: "DISETUJUI" },
  { label: "Perlu Revisi", value: "PERLU_REVISI" },
  { label: "Ditolak", value: "DITOLAK" },
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function PapanisasiTableView({
  items,
  pagination,
  isLoading,
  isSuperAdmin,
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onInspect,
}: PapanisasiTableViewProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <Button
                key={tab.label}
                type="button"
                size="sm"
                variant={active ? "filled" : "outline"}
                color={active ? "primary" : "secondary"}
                onClick={() => onStatusFilterChange(tab.value)}
              >
                {tab.label}
              </Button>
            );
          })}
        </div>

        <SearchField
          size="sm"
          value={search}
          onChange={onSearchChange}
          placeholder="Cari masjid, kode LTMNU, pengaju..."
          ariaLabel="Cari pengajuan papanisasi"
          className="w-full lg:w-80"
        />
      </div>

      <div className="p-4">
        <Table>
          <TableHead className="h-12 bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <TableRow className="hover:bg-transparent">
              <TableHeaderCell>Masjid / Kode</TableHeaderCell>
              <TableHeaderCell>Foto Posisi &amp; Keterangan</TableHeaderCell>
              <TableHeaderCell>Pengaju &amp; Tanggal</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-slate-500">
                  Memuat daftar pengajuan papanisasi...
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-slate-500">
                  Belum ada pengajuan papanisasi yang sesuai filter.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="whitespace-normal">
                    <p className="font-semibold text-slate-900">{item.mosqueName}</p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                      {item.mosqueLtmnuCode} · Kec. {item.mosqueDistrictName}
                    </p>
                  </TableCell>
                  <TableCell className="max-w-xs whitespace-normal">
                    <div className="flex items-center gap-1.5">
                      {item.photos.slice(0, 3).map((photo, idx) => (
                        <Image
                          key={photo.id}
                          src={photo.url}
                          alt={photo.fileName || `Foto posisi plang ${idx + 1}`}
                          width={36}
                          height={36}
                          unoptimized
                          className="h-9 w-9 rounded-md border border-slate-200 object-cover"
                        />
                      ))}
                      {item.photos.length === 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <ImageIcon className="h-3.5 w-3.5" /> Tidak ada foto
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {item.positionDescription}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-semibold text-slate-800">{item.submittedByName}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{formatDate(item.submittedAt)}</p>
                  </TableCell>
                  <TableCell>
                    <PapanisasiStatusBadge status={item.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      color="primary"
                      leftIcon={Eye}
                      onClick={() => onInspect(item)}
                    >
                      {isSuperAdmin &&
                      (item.status === "MENUNGGU_PERSETUJUAN" || item.status === "PERLU_REVISI")
                        ? "Tinjau & Proses"
                        : "Lihat Detail"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {pagination.totalPages > 1 ? (
          <div className="mt-4 flex justify-end">
            <Pagination
              currentPage={pagination.page}
              totalItems={pagination.total}
              itemsPerPage={pagination.limit}
              onPageChangeAction={onPageChange}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
