"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import type {
  AdminMosqueSummaryDTO,
  PaginatedRegistrationsDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { AdminMosqueVerificationWorkspace } from "@/sections/verifications/organisms/AdminMosqueVerificationWorkspace";
import { RegistrationVerificationWorkspace } from "@/sections/verifications/organisms/RegistrationVerificationWorkspace";

interface VerificationsSectionProps {
  readonly initialData: PaginatedRegistrationsDTO;
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

export function VerificationsSection({ initialData, initialMosques }: VerificationsSectionProps) {
  const [activeMode, setActiveMode] = useState<"mosques" | "accounts">("mosques");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
            <Check className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
              Verifikasi Pendaftaran
            </h1>
            <p className="mt-0.5 text-sm text-[#64748b]">
              Periksa kelengkapan profil masjid dan verifikasi pendaftaran pengurus TakmirDigital.
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-[#e2e8f0] bg-[#f4f7f5] p-1">
          <button
            type="button"
            onClick={() => setActiveMode("mosques")}
            className={`min-h-10 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeMode === "mosques"
                ? "bg-white text-[#064d36] shadow-xs"
                : "text-[#64748b] hover:text-[#172b24]"
            }`}
          >
            Verifikasi Data Masjid ({initialMosques.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("accounts")}
            className={`min-h-10 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeMode === "accounts"
                ? "bg-white text-[#064d36] shadow-xs"
                : "text-[#64748b] hover:text-[#172b24]"
            }`}
          >
            Akun Pengurus ({initialData.stats.waiting})
          </button>
        </div>
      </div>

      {activeMode === "mosques" ? (
        <AdminMosqueVerificationWorkspace initialMosques={initialMosques} />
      ) : (
        <RegistrationVerificationWorkspace initialData={initialData} />
      )}
    </div>
  );
}
