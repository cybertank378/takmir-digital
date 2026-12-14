"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import type { TakmirDTO } from "@/modules/takmirs/domain/types/TakmirTypes";
import { Button } from "@/shared-ui/components/Button";

interface TakmirListCardProps {
  readonly takmirs: readonly TakmirDTO[];
  readonly onAddClick: () => void;
  readonly onToggleStatus: (takmir: TakmirDTO) => void;
  readonly onEdit: (takmir: TakmirDTO) => void;
  readonly onDelete: (takmir: TakmirDTO) => void;
}

export function TakmirListCard({
  takmirs,
  onAddClick,
  onToggleStatus,
  onEdit,
  onDelete,
}: TakmirListCardProps) {
  return (
    <div className="mt-7">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#172b24]">Daftar Takmir Masjid</h2>
          <p className="text-sm text-[#64748b]">Daftar takmir terdaftar pada masjid ini.</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={onAddClick}
          leftIcon={<Plus className="h-3.5 w-3.5" strokeWidth={1.75} />}
        >
          Tambah Takmir
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0]">
        {takmirs.length === 0 ? (
          <p className="p-6 text-center text-sm text-[#64748b]">Belum ada data takmir.</p>
        ) : (
          <div className="divide-y divide-[#e2e8f0]">
            {takmirs.map((person) => {
              const active = person.position?.isActive ?? true;
              const bidangText =
                person.position?.bidang && person.position.bidang.length > 0
                  ? person.position.bidang.join(", ")
                  : "-";
              const periodText = person.position?.servicePeriod || "-";
              return (
                <div
                  key={person.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[#172b24]">{person.fullName}</div>
                    <div className="text-xs text-[#64748b]">
                      {person.position?.primaryRole ?? "-"} · {bidangText} · Masa Khidmat{" "}
                      {periodText}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        active ? "bg-[#eaf5ef] text-[#16734f]" : "bg-[#f1f5f9] text-[#64748b]"
                      }`}
                    >
                      {active ? "Aktif" : "Nonaktif"}
                    </span>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => onToggleStatus(person)}
                    >
                      {active ? "Nonaktifkan" : "Aktifkan"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => onEdit(person)}
                      leftIcon={<Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => onDelete(person)}
                      leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
