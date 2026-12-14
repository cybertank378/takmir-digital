"use client";

import { useState } from "react";
import type { BrandingRequestDTO } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type {
  FacilityDTO,
  FacilitySummaryDTO,
} from "@/modules/facilities/domain/types/FacilityTypes";
import { BrandingRequestPanel } from "@/sections/branding-requests/organisms/BrandingRequestPanel";
import { FacilityInventoryPanel } from "@/sections/facilities/organisms/FacilityInventoryPanel";
import Button from "@/shared-ui/components/Button";

interface FacilitiesWorkspaceViewProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly canPrintQr?: boolean;
  readonly verificationStatus?: string;
  readonly publicationStatus?: string;
  readonly initialSummary: FacilitySummaryDTO;
  readonly initialFacilities: readonly FacilityDTO[];
  readonly initialRequests: readonly BrandingRequestDTO[];
}

export function FacilitiesWorkspaceView({
  mosqueId,
  mosqueName,
  ltmnuCode,
  canPrintQr = false,
  verificationStatus,
  publicationStatus,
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
        <Button
          type="button"
          variant={activeTab === "inventory" ? "label" : "outline"}
          color={activeTab === "inventory" ? "primary" : "secondary"}
          onClick={() => setActiveTab("inventory")}
          fullWidth
          className="justify-start gap-2.5"
        >
          <span
            className={`inline-grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
              activeTab === "inventory" ? "bg-[#16734f] text-white" : "bg-[#eef2f0] text-[#475569]"
            }`}
          >
            1
          </span>
          <span className="truncate">Data Fasilitas</span>
        </Button>

        <Button
          type="button"
          variant={activeTab === "branding" ? "label" : "outline"}
          color={activeTab === "branding" ? "primary" : "secondary"}
          onClick={() => setActiveTab("branding")}
          fullWidth
          className="justify-start gap-2.5"
        >
          <span
            className={`inline-grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
              activeTab === "branding" ? "bg-[#16734f] text-white" : "bg-[#eef2f0] text-[#475569]"
            }`}
          >
            2
          </span>
          <span className="truncate">Publikasi, QR &amp; Plang</span>
        </Button>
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
          verificationStatus={verificationStatus}
          publicationStatus={publicationStatus}
          initialRequests={initialRequests}
        />
      )}
    </div>
  );
}
