"use client";

import { ExternalLink, QrCode } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import { LtmnuTierBadge } from "@/sections/mosques/atoms/LtmnuTierBadge";
import { Button } from "@/shared-ui/components/Button";

interface BrandingRequestBannerProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly canPrintQr?: boolean;
}

export function BrandingRequestBanner({
  mosqueId,
  mosqueName,
  ltmnuCode,
  canPrintQr = false,
}: BrandingRequestBannerProps) {
  const router = useRouter();

  const handleOpenQrCard = () => {
    router.push(APP_ROUTES.dashboardQrCard(mosqueId));
  };

  return (
    <div className="flex flex-wrap items-center gap-3.5 rounded-xl border border-[#e2e8f0] p-3.5">
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
        <QrCode className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <strong className="block truncate text-base font-bold text-[#172b24]">{mosqueName}</strong>
        <small className="text-xs text-[#64748b]">
          Formulir pengajuan publikasi portal publik ASWAJA, Stiker QR-LTMNU, dan papanisasi
        </small>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="shrink-0 rounded-full bg-[#eaf5ef] px-3 py-1.5 font-mono text-xs font-bold text-[#16734f]">
          {ltmnuCode}
        </span>
        <LtmnuTierBadge ltmnuCode={ltmnuCode} />
        {canPrintQr ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            color="primary"
            rightIcon={ExternalLink}
            onClick={handleOpenQrCard}
          >
            Kartu QR
          </Button>
        ) : null}
      </div>
    </div>
  );
}
