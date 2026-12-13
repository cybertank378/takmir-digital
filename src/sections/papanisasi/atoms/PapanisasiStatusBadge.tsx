"use client";

import type { PapanisasiStatus } from "@/libs/enums";
import { Badge } from "@/shared-ui/components/Badge";

interface PapanisasiStatusBadgeProps {
  readonly status: PapanisasiStatus;
}

const STATUS_CONFIG: Readonly<
  Record<
    PapanisasiStatus,
    {
      readonly label: string;
      readonly variant: "active" | "warning" | "danger" | "neutral";
    }
  >
> = {
  MENUNGGU_PERSETUJUAN: {
    label: "Menunggu Persetujuan",
    variant: "warning",
  },
  DISETUJUI: {
    label: "Disetujui",
    variant: "active",
  },
  PERLU_REVISI: {
    label: "Perlu Revisi",
    variant: "warning",
  },
  DITOLAK: {
    label: "Ditolak",
    variant: "danger",
  },
};

export function PapanisasiStatusBadge({ status }: PapanisasiStatusBadgeProps) {
  const cfg = STATUS_CONFIG[status] ?? {
    label: status.replaceAll("_", " "),
    variant: "neutral" as const,
  };

  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
