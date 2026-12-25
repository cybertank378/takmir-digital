"use client";

import { AlertCircle, Ban, Database, Pencil, RefreshCw, RotateCcw } from "lucide-react";
import type {
  MasterDataEntity,
  MasterDataItem,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import Badge from "@/shared-ui/components/Badge";
import Button from "@/shared-ui/components/Button";
import Pagination from "@/shared-ui/components/Pagination";
import Skeleton from "@/shared-ui/components/Skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface MasterDataTableProps {
  readonly activeEntity: MasterDataEntity;
  readonly items: readonly MasterDataItem[];
  readonly total: number;
  readonly page: number;
  readonly pageLimit: number;
  readonly loading: boolean;
  readonly loadError: string | null;
  readonly canModify: boolean;
  readonly hasActiveFilters: boolean;
  readonly onRetry: () => void;
  readonly onResetFilters: () => void;
  readonly onEdit: (item: MasterDataItem) => void;
  readonly onDeactivate: (item: MasterDataItem) => void;
  readonly onPageChange: (page: number) => void;
}

function getMainColumnHeader(entity: MasterDataEntity): string {
  switch (entity) {
    case "regions":
      return "Nama Wilayah";
    case "facility-masters":
      return "Nama Fasilitas";
    case "activity-indicators":
      return "Indikator Pertanyaan";
    case "references":
      return "Label Referensi";
  }
}

function getMetaColumnHeader(entity: MasterDataEntity): string {
  switch (entity) {
    case "regions":
      return "Keterangan";
    case "facility-masters":
      return "Kategori / Satuan";
    case "activity-indicators":
      return "Bidang";
    case "references":
      return "Tipe";
  }
}

function getDisplayFields(item: MasterDataItem): {
  readonly code: string;
  readonly main: string;
  readonly meta: string;
} {
  if (item.entity === "regions") {
    return {
      code: item.code,
      main: item.name,
      meta:
        item.regionType === "SUB_DISTRICT"
          ? `Kelurahan (${item.districtName ?? item.districtCode ?? "-"})`
          : "Kecamatan",
    };
  }
  if (item.entity === "facility-masters") {
    return {
      code: item.code,
      main: item.name,
      meta: `${item.category} · ${item.defaultUnit}`,
    };
  }
  if (item.entity === "activity-indicators") {
    return {
      code: item.questionCode,
      main: item.label,
      meta: `${item.sectionCode} - ${item.sectionTitle}`,
    };
  }
  return {
    code: item.code,
    main: item.label,
    meta: item.type,
  };
}

export function MasterDataTable({
  activeEntity,
  items,
  total,
  page,
  pageLimit,
  loading,
  loadError,
  canModify,
  hasActiveFilters,
  onRetry,
  onResetFilters,
  onEdit,
  onDeactivate,
  onPageChange,
}: MasterDataTableProps) {
  const colSpan = canModify ? 5 : 4;

  return (
    <>
      {loadError ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{loadError}</span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            color="error"
            leftIcon={RefreshCw}
            onClick={onRetry}
          >
            Coba Lagi
          </Button>
        </div>
      ) : null}

      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Kode</TableHeaderCell>
            <TableHeaderCell>{getMainColumnHeader(activeEntity)}</TableHeaderCell>
            <TableHeaderCell>{getMetaColumnHeader(activeEntity)}</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            {canModify ? <TableHeaderCell className="text-right">Aksi</TableHeaderCell> : null}
          </TableRow>
        </TableHead>
        <TableBody>
          {loading && items.length === 0 ? (
            ["s1", "s2", "s3", "s4", "s5"].map((key) => (
              <TableRow key={key}>
                <TableCell colSpan={colSpan}>
                  <Skeleton height={22} className="w-full" />
                </TableCell>
              </TableRow>
            ))
          ) : items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={colSpan} className="py-10 text-center">
                <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <Database className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-[#172b24]">
                    Tidak ada data master yang ditemukan
                  </p>
                  <p className="text-xs text-[#64748b]">
                    Coba ubah kata kunci pencarian atau filter status untuk melihat data lainnya.
                  </p>
                  {hasActiveFilters ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      color="secondary"
                      leftIcon={RotateCcw}
                      onClick={onResetFilters}
                    >
                      Reset Filter
                    </Button>
                  ) : null}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => {
              const fields = getDisplayFields(item);
              return (
                <TableRow key={item.id}>
                  <TableCell>
                    <Badge color="primary" className="font-mono">
                      {fields.code}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium text-[#172b24]">{fields.main}</TableCell>
                  <TableCell className="text-xs text-[#64748b]">{fields.meta}</TableCell>
                  <TableCell>
                    <Badge color={item.isActive ? "success" : "secondary"}>
                      {item.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  {canModify ? (
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          leftIcon={Pencil}
                          onClick={() => onEdit(item)}
                        >
                          Edit
                        </Button>
                        {item.isActive ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="label"
                            color="error"
                            leftIcon={Ban}
                            onClick={() => onDeactivate(item)}
                          >
                            Nonaktifkan
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  ) : null}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      <div className="mt-4">
        <Pagination
          currentPage={page}
          totalItems={total}
          itemsPerPage={pageLimit}
          onPageChangeAction={onPageChange}
        />
      </div>
    </>
  );
}
