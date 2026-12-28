"use client";

import { CheckCircle2, Clock, RotateCcw, Signpost } from "lucide-react";
import type { PapanisasiResponseDTO } from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";

interface PapanisasiHeroViewProps {
  readonly items: readonly PapanisasiResponseDTO[];
  readonly totalCount: number;
}

export function PapanisasiHeroView({ items, totalCount }: PapanisasiHeroViewProps) {
  const pendingCount = items.filter((i) => i.status === "MENUNGGU_PERSETUJUAN").length;
  const approvedCount = items.filter((i) => i.status === "DISETUJUI").length;
  const revisionCount = items.filter((i) => i.status === "PERLU_REVISI").length;

  const stats = [
    {
      label: "Total Pengajuan",
      value: totalCount,
      icon: Signpost,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Menunggu Persetujuan",
      value: pendingCount,
      icon: Clock,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Disetujui",
      value: approvedCount,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Perlu Revisi",
      value: revisionCount,
      icon: RotateCcw,
      tone: "bg-orange-50 text-orange-700",
    },
  ] as const;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-500">{stat.label}</p>
              <p className="tabular-nums text-xl font-extrabold text-slate-900">{stat.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
