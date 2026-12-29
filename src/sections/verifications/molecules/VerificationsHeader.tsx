"use client";

import { Check } from "lucide-react";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";

export type VerificationMode = "mosques" | "accounts";

interface VerificationsHeaderProps {
  readonly activeMode: VerificationMode;
  readonly mosquesCount: number;
  readonly waitingAccountsCount: number;
  readonly assignedDistrictName?: string | null;
  readonly onModeChange: (mode: VerificationMode) => void;
}

export function VerificationsHeader({
  activeMode,
  mosquesCount,
  waitingAccountsCount,
  assignedDistrictName,
  onModeChange,
}: VerificationsHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
          <Check className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
              Verifikasi Pendaftaran
            </h1>
            {assignedDistrictName ? (
              <Badge variant="active">Wilayah Tugas: Kec. {assignedDistrictName}</Badge>
            ) : null}
          </div>
          <p className="mt-0.5 text-sm text-[#64748b]">
            Periksa kelengkapan profil masjid dan verifikasi pendaftaran pengurus TakmirDigital.
          </p>
        </div>
      </div>

      <div className="flex w-full max-w-full flex-wrap gap-1 rounded-xl border border-[#e2e8f0] bg-[#f4f7f5] p-1 sm:inline-flex sm:w-auto">
        <Button
          type="button"
          variant={activeMode === "mosques" ? "secondary" : "ghost"}
          aria-pressed={activeMode === "mosques"}
          onClick={() => onModeChange("mosques")}
          className={`min-h-10 min-w-0 flex-1 whitespace-normal rounded-lg px-3.5 py-1.5 text-center text-xs font-semibold leading-tight transition-colors sm:flex-initial sm:whitespace-nowrap ${
            activeMode === "mosques"
              ? "bg-white text-[#064d36] shadow-xs hover:bg-white"
              : "border-transparent bg-transparent text-[#64748b] shadow-none hover:bg-white/60 hover:text-[#172b24]"
          }`}
        >
          Verifikasi Data Masjid ({mosquesCount})
        </Button>

        <Button
          type="button"
          variant={activeMode === "accounts" ? "secondary" : "ghost"}
          aria-pressed={activeMode === "accounts"}
          onClick={() => onModeChange("accounts")}
          className={`min-h-10 min-w-0 flex-1 whitespace-normal rounded-lg px-3.5 py-1.5 text-center text-xs font-semibold leading-tight transition-colors sm:flex-initial sm:whitespace-nowrap ${
            activeMode === "accounts"
              ? "bg-white text-[#064d36] shadow-xs hover:bg-white"
              : "border-transparent bg-transparent text-[#64748b] shadow-none hover:bg-white/60 hover:text-[#172b24]"
          }`}
        >
          Akun Pengurus ({waitingAccountsCount})
        </Button>
      </div>
    </div>
  );
}
