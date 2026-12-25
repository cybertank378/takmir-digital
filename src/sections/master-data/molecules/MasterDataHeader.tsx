"use client";

import { Plus, RefreshCw, ShieldCheck } from "lucide-react";
import Badge from "@/shared-ui/components/Badge";
import Button from "@/shared-ui/components/Button";

interface MasterDataHeaderProps {
  readonly canModify: boolean;
  readonly loading: boolean;
  readonly onRefresh: () => void;
  readonly onCreate: () => void;
}

export function MasterDataHeader({
  canModify,
  loading,
  onRefresh,
  onCreate,
}: MasterDataHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-[#172b24]">
            Manajemen Master Data
          </h1>
          <Badge color={canModify ? "success" : "secondary"}>
            <ShieldCheck className="mr-1 inline h-3.5 w-3.5" strokeWidth={2} />
            {canModify ? "SUPER_ADMIN" : "Hanya Baca"}
          </Badge>
        </div>
        <p className="text-sm text-[#64748b]">
          Kelola data referensi wilayah, master fasilitas, indikator kegiatan, dan opsi sistem
          TakmirDigital.
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          color="secondary"
          size="sm"
          leftIcon={RefreshCw}
          isLoading={loading}
          onClick={onRefresh}
        >
          Muat Ulang
        </Button>
        {canModify ? (
          <Button type="button" size="sm" leftIcon={Plus} onClick={onCreate}>
            Tambah Data
          </Button>
        ) : null}
      </div>
    </div>
  );
}
