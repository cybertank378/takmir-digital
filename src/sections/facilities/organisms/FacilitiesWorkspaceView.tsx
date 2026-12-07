"use client";

import { useState } from "react";
import type { BrandingRequestDTO } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type {
  FacilityDTO,
  FacilitySummaryDTO,
} from "@/modules/facilities/domain/types/FacilityTypes";
import { BrandingRequestPanel } from "@/sections/branding-requests/organisms/BrandingRequestPanel";
import { FacilityInventoryPanel } from "@/sections/facilities/organisms/FacilityInventoryPanel";

interface FacilitiesWorkspaceViewProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly canPrintQr?: boolean;
  readonly initialSummary: FacilitySummaryDTO;
  readonly initialFacilities: readonly FacilityDTO[];
  readonly initialRequests: readonly BrandingRequestDTO[];
}

export function FacilitiesWorkspaceView({
  mosqueId,
  mosqueName,
  ltmnuCode,
  canPrintQr = false,
  initialSummary,
  initialFacilities,
  initialRequests,
}: FacilitiesWorkspaceViewProps) {
  const [activeTab, setActiveTab] = useState<"inventory" | "branding">("inventory");

  return (
    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-7">
      <header>
        <p className="mb-1.5 text-[11px] font-extrabold tracking-[0.11em] text-[#16734f] uppercase">
          TakmirDigital · Inventaris Masjid
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#172b24] sm:text-[27px]">
          Data Fasilitas Masjid
        </h1>
        <p className="mt-1.5 text-sm text-[#64748b]">
          Pendataan sarana dan prasarana yang dimiliki masjid.
        </p>
      </header>

      <nav className="mt-6 mb-5 grid grid-cols-2 gap-2.5" aria-label="Menu Fasilitas">
        <button
          type="button"
          onClick={() => setActiveTab("inventory")}
          className={`flex min-h-12 w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors sm:px-4 sm:text-sm ${
            activeTab === "inventory"
              ? "border-[#16734f] bg-[#eaf5ef] text-[#16734f]"
              : "border-[#e2e8f0] bg-white text-[#475569] hover:bg-slate-50"
          }`}
        >
          <span
            className={`inline-grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
              activeTab === "inventory" ? "bg-[#16734f] text-white" : "bg-[#eef2f0] text-[#475569]"
            }`}
          >
            1
          </span>
          <span className="truncate">Data Fasilitas</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("branding")}
          className={`flex min-h-12 w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors sm:px-4 sm:text-sm ${
            activeTab === "branding"
              ? "border-[#16734f] bg-[#eaf5ef] text-[#16734f]"
              : "border-[#e2e8f0] bg-white text-[#475569] hover:bg-slate-50"
          }`}
        >
          <span
            className={`inline-grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
              activeTab === "branding" ? "bg-[#16734f] text-white" : "bg-[#eef2f0] text-[#475569]"
            }`}
          >
            2
          </span>
          <span className="truncate">Pengajuan QR LTMNU &amp; Plang</span>
        </button>
      </nav>

      {activeTab === "inventory" ? (
        <FacilityInventoryPanel
          mosqueId={mosqueId}
          mosqueName={mosqueName}
          ltmnuCode={ltmnuCode}
          initialSummary={initialSummary}
          initialItems={initialFacilities}
        />
      ) : (
        <BrandingRequestPanel
          mosqueId={mosqueId}
          mosqueName={mosqueName}
          ltmnuCode={ltmnuCode}
          canPrintQr={canPrintQr}
          initialRequests={initialRequests}
        />
      )}
    </div>
  );
}
