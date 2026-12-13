"use client";

import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import { Button } from "@/shared-ui/components/Button";

interface PortalNoticeBannerProps {
  readonly totalPublished: number;
  readonly totalVerified: number;
  readonly totalDraft: number;
  readonly mapPointCount: number;
}

export function PortalNoticeBanner({
  totalPublished,
  totalVerified,
  totalDraft,
  mapPointCount,
}: PortalNoticeBannerProps) {
  const router = useRouter();
  const hasPublished = totalPublished > 0;

  const handleNavigateRegister = () => {
    router.push(APP_ROUTES.REGISTER);
  };

  return (
    <div
      role="status"
      className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:px-5 ${
        hasPublished
          ? "border-[#16734f]/25 bg-[#eaf5ef] text-[#064d36]"
          : "border-[#eab308]/40 bg-[#fff3d8] text-[#172b24]"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            hasPublished ? "bg-[#16734f] text-white" : "bg-[#92400e] text-white"
          }`}
        >
          {hasPublished ? (
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
          ) : (
            <Info className="h-5 w-5" strokeWidth={1.75} />
          )}
        </div>
        <div>
          <p className="font-display text-sm font-bold">
            {hasPublished
              ? `Data Publik Aktif: ${totalPublished} Masjid & Musholla Terpublikasi`
              : "Portal Publik Menunggu Publikasi Masjid Terverifikasi"}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#172b24]/85">
            {hasPublished
              ? `${totalVerified} entitas telah terverifikasi Admin LTMNU dan Tim Verifikator, dengan ${mapPointCount} titik koordinat aktif pada peta sebaran.`
              : `Saat ini terdapat ${totalDraft} draf dalam proses pendataan. Hanya masjid berstatus Terverifikasi dan Disetujui Publikasi oleh Tim Verifikator yang tampil di portal publik demi menjaga validitas data.`}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {hasPublished ? (
          <a
            href="#direktori"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#064d36] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16734f]"
          >
            <span>Lihat Direktori</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </a>
        ) : (
          <Button
            type="button"
            variant="filled"
            color="primary"
            size="sm"
            rightIcon={ArrowRight}
            onClick={handleNavigateRegister}
            className="min-h-11 bg-[#064d36] text-xs font-semibold text-white hover:bg-[#16734f]"
          >
            Daftarkan Masjid
          </Button>
        )}
      </div>
    </div>
  );
}
