"use client";

import { Trash2 } from "lucide-react";
import type {
  DomainNuOrgType,
  TakmirNuAmanahDTO,
} from "@/modules/takmirs/domain/types/TakmirTypes";
import { Button } from "@/shared-ui/components/Button";

interface AmanahListCardProps {
  readonly amanahs: readonly TakmirNuAmanahDTO[];
  readonly onDelete: (amanah: TakmirNuAmanahDTO) => void;
}

function formatOrgTypeBadge(type: DomainNuOrgType): string {
  if (type === "NU") return "NU";
  if (type === "BANOM") return "Banom";
  return "Lembaga";
}

export function AmanahListCard({ amanahs, onDelete }: AmanahListCardProps) {
  return (
    <div className="mt-7">
      <div className="mb-3">
        <h2 className="text-lg font-bold text-[#172b24]">Riwayat Amanah NU</h2>
        <p className="text-sm text-[#64748b]">
          Satu takmir dapat memiliki beberapa amanah organisasi.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0]">
        {amanahs.length === 0 ? (
          <p className="p-6 text-center text-sm text-[#64748b]">
            Belum ada amanah NU yang ditambahkan.
          </p>
        ) : (
          <div className="divide-y divide-[#e2e8f0]">
            {amanahs.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#172b24]">{a.takmirName}</div>
                  <div className="text-xs text-[#64748b]">
                    {a.orgName} · {a.orgLevel} · {a.position}
                    {a.servicePeriod ? ` · ${a.servicePeriod}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-bold text-[#16734f]">
                    {formatOrgTypeBadge(a.orgType)}
                  </span>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => onDelete(a)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
                  >
                    Hapus
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
