"use client";

import { CloudOff, HardDrive, RotateCcw, Trash2 } from "lucide-react";
import type { FormDraftStatus } from "@/hooks/useFormDraft";
import type { DraftRecord } from "@/libs/draftStorage";
import { Button } from "@/shared-ui/components/Button";

interface DraftStatusBarProps<T> {
  readonly status: FormDraftStatus;
  readonly lastSavedAt: number | null;
  readonly isOffline: boolean;
  readonly pendingDraft: DraftRecord<T> | null;
  readonly onRestore: () => void;
  readonly onDiscard: () => void | Promise<void>;
  readonly className?: string;
}

function formatDraftTime(timestamp: number | null): string {
  if (!timestamp) return "";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));
  } catch {
    return "";
  }
}

export function DraftStatusBar<T>({
  status,
  lastSavedAt,
  isOffline,
  pendingDraft,
  onRestore,
  onDiscard,
  className = "",
}: DraftStatusBarProps<T>) {
  const savedTime = formatDraftTime(lastSavedAt);
  const pendingTime = formatDraftTime(pendingDraft?.updatedAt ?? null);

  const showStatusPill = status !== "idle" || isOffline;

  if (!pendingDraft && !showStatusPill) {
    return null;
  }

  let statusText = "";
  let pillTone = "border-slate-200 bg-slate-50 text-slate-600";

  if (status === "saving") {
    statusText = "Menyimpan draf...";
    pillTone = "border-emerald-200 bg-emerald-50/70 text-emerald-700";
  } else if (status === "offline-restored") {
    statusText = savedTime
      ? `Mode offline: menampilkan draf lokal terakhir (${savedTime})`
      : "Mode offline: menampilkan draf lokal terakhir";
    pillTone = "border-amber-200 bg-amber-50 text-amber-800";
  } else if (status === "offline-saved" || (isOffline && status === "saved")) {
    statusText = savedTime
      ? `Offline - tersimpan di perangkat (${savedTime})`
      : "Offline - tersimpan di perangkat";
    pillTone = "border-amber-200 bg-amber-50 text-amber-800";
  } else if (status === "saved") {
    statusText = savedTime ? `Draf tersimpan lokal (${savedTime})` : "Draf tersimpan lokal";
    pillTone = "border-emerald-200 bg-emerald-50/70 text-emerald-700";
  } else if (isOffline) {
    statusText = "Mode offline - perubahan akan disimpan di perangkat";
    pillTone = "border-amber-200 bg-amber-50 text-amber-800";
  }

  return (
    <div className={`space-y-2 ${className}`.trim()}>
      {pendingDraft ? (
        <div
          role="status"
          className="flex flex-col gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2">
            <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p className="leading-relaxed">
              Terdapat draf lokal yang belum terkirim
              {pendingTime ? ` (disimpan pukul ${pendingTime})` : ""}. Pulihkan perubahan Anda?
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="filled"
              color="primary"
              leftIcon={RotateCcw}
              onClick={onRestore}
            >
              Pulihkan draf
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              color="secondary"
              leftIcon={Trash2}
              onClick={() => void onDiscard()}
            >
              Buang draf
            </Button>
          </div>
        </div>
      ) : null}

      {showStatusPill && statusText ? (
        <div className="flex items-center justify-end">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${pillTone}`}
          >
            {isOffline || status === "offline-restored" || status === "offline-saved" ? (
              <CloudOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{statusText}</span>
          </span>
        </div>
      ) : null}
    </div>
  );
}
