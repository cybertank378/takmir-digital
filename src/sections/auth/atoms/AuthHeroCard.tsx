"use client";

import { ArrowLeft, CheckCircle2, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import { Button } from "@/shared-ui/components/Button";
import { LtmnuLogo, MasjidIcon, PengurusIcon } from "@/shared-ui/components/Icons";

interface AuthHeroCardProps {
  readonly title: string;
  readonly subtitle: string;
}

const HIGHLIGHTS = [
  {
    icon: MasjidIcon,
    title: "Profil Masjid 5 Tahap",
    description:
      "Pendataan identitas, Tradisi Aswaja, legalitas tanah wakaf, dan dokumentasi terstruktur.",
  },
  {
    icon: PengurusIcon,
    title: "Manajemen Takmir/DKM",
    description: "Pencatatan kepengurusan takmir, bidang khidmah, serta rekap amanah organisasi.",
  },
  {
    icon: MapPin,
    title: "Peta Sebaran & Verifikasi Berjenjang",
    description:
      "Validasi berjenjang Admin LTMNU dan Super Admin menuju direktori publik Kota Tangerang.",
  },
] as const;

export function AuthHeroCard({ title, subtitle }: AuthHeroCardProps) {
  const router = useRouter();

  const handleNavigateHome = () => {
    router.push(APP_ROUTES.HOME);
  };

  return (
    <aside className="relative flex flex-col justify-between overflow-hidden bg-[#064d36] px-6 py-7 text-white sm:px-10 lg:min-h-screen lg:px-12 lg:py-10">
      {/* Subtle geometric masjid-arch motif (identity accent, no generic grid) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute -right-24 -bottom-24 h-[420px] w-[420px] text-[#16734f]/35"
        fill="none"
      >
        <path
          d="M60 380V210C60 120 130 55 200 20C270 55 340 120 340 210V380"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M105 380V225C105 155 155 105 200 75C245 105 295 155 295 225V380"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="200" cy="215" r="46" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      <div className="relative z-10 flex flex-col gap-8">
        <div className="flex items-center justify-between gap-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={ArrowLeft}
            onClick={handleNavigateHome}
            className="min-h-11 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-[#eaf5ef] hover:bg-white/20 hover:text-white"
          >
            Portal Publik
          </Button>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#16734f] shadow-sm">
            <LtmnuLogo className="object-contain" />
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-white">{title}</p>
            <p className="text-xs text-[#eaf5ef]/90">{subtitle}</p>
          </div>
        </div>

        <div className="hidden space-y-6 pt-4 lg:block">
          <h2 className="font-display text-2xl font-bold leading-snug tracking-tight text-white">
            Sistem Pendataan &amp; Manajemen Takmir Masjid serta Musholla Berhaluan/Berkarakter
            ASWAJA di Kota Tangerang
          </h2>
          <div className="space-y-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-white/15 bg-white/5 p-4 transition-colors hover:bg-white/10"
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#16734f] text-[#eaf5ef]">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#eaf5ef]/85">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-8 hidden items-center gap-2 border-t border-white/15 pt-5 text-xs text-[#eaf5ef]/85 lg:flex">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#078447]" strokeWidth={1.75} />
        <span>Terhubung langsung dengan verifikasi resmi LTMNU Kota Tangerang</span>
      </div>
    </aside>
  );
}
