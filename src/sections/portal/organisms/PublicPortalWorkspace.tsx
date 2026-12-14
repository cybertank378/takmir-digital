"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type {
  PublicDashboardDTO,
  PublicMosqueDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import { PortalNoticeBanner } from "@/sections/portal/atoms/PortalNoticeBanner";
import { PortalBannerSection } from "@/sections/portal/molecules/PortalBannerSection";
import { PortalChartsView } from "@/sections/portal/molecules/PortalChartsView";
import { PortalDirectorySection } from "@/sections/portal/molecules/PortalDirectorySection";
import {
  PortalHeader,
  type PortalNavItem,
} from "@/sections/portal/molecules/PortalHeader";
import { PortalHeroView } from "@/sections/portal/molecules/PortalHeroView";
import {
  type MobileTabId,
  PortalMobileBottomNav,
} from "@/sections/portal/molecules/PortalMobileBottomNav";
import { Card } from "@/shared-ui/components/Card";

const PublicLeafletMap = dynamic(
  () =>
    import("@/sections/portal/organisms/PublicLeafletMap").then(
      (mod) => mod.PublicLeafletMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[calc(100dvh-250px)] min-h-[380px] w-full items-center justify-center rounded-xl border border-[#e2e8f0] bg-[#f4f7f5] text-sm text-[#64748b] md:h-[420px]">
        Memuat peta sebaran interaktif...
      </div>
    ),
  },
);

interface PublicPortalWorkspaceProps {
  readonly dashboard: PublicDashboardDTO;
  readonly initialDirectory: readonly PublicMosqueDTO[];
}

const NAV_ITEMS: readonly PortalNavItem[] = [
  { href: "#beranda", label: "Beranda" },
  { href: "#rekap-data", label: "Statistik & Grafik" },
  { href: "#peta-sebaran", label: "Peta Sebaran" },
  { href: "#direktori", label: "Direktori Masjid" },
  { href: "#tentang", label: "Tentang" },
];

const HASH_TO_MOBILE_TAB: Record<string, MobileTabId> = {
  "#beranda": "beranda",
  "#tentang": "beranda",
  "#rekap-data": "statistik",
  "#peta-sebaran": "peta",
  "#direktori": "direktori",
};

export function PublicPortalWorkspace({
  dashboard,
  initialDirectory,
}: PublicPortalWorkspaceProps) {
  const router = useRouter();
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTabId>("beranda");

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  const handleSelectMobileTab = (tab: MobileTabId) => {
    setActiveMobileTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleScrollToSection = (hash: string) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      const targetTab = HASH_TO_MOBILE_TAB[hash];
      if (targetTab) {
        setActiveMobileTab(targetTab);
        if (hash === "#tentang") {
          window.setTimeout(() => {
            document
              .querySelector("#tentang")
              ?.scrollIntoView({ behavior: "smooth" });
          }, 50);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }
    }

    const target = document.querySelector(hash);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
      return;
    }
    window.location.hash = hash;
  };

  const { summary } = dashboard;
  const totalPublished =
    summary.totalPublishedMosques + summary.totalPublishedMushollas;

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f4f7f5] pb-28 text-[#172b24] md:pb-0">
      <PortalHeader
        navItems={NAV_ITEMS}
        onNavigate={handleNavigate}
        onScrollToSection={handleScrollToSection}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-5 sm:px-6 md:space-y-10 md:py-8">
        <PortalBannerSection
          visibleOnMobile={activeMobileTab === "beranda"}
          onScrollToSection={handleScrollToSection}
        />

        <div
          className={
            activeMobileTab === "beranda" ? "block" : "hidden md:block"
          }
        >
          <PortalNoticeBanner
            totalPublished={totalPublished}
            totalVerified={summary.totalVerifiedEntities}
            totalDraft={summary.totalDraftEntities}
            mapPointCount={dashboard.mapPoints.length}
          />
        </div>

        <section
          id="rekap-data"
          className={`space-y-5 md:space-y-6 ${activeMobileTab === "beranda" || activeMobileTab === "statistik"
            ? "block"
            : "hidden md:block"
            }`}
        >
          <div
            className={
              activeMobileTab === "statistik" ? "block" : "hidden md:block"
            }
          >
            <h2 className="font-display text-xl font-bold text-[#172b24]">
              Statistik &amp; Grafik Pendataan
            </h2>
            <p className="text-sm text-[#64748b]">
              Visualisasi sebaran 13 kecamatan dan status verifikasi masjid dan
              musholla di Kota Tangerang.
            </p>
          </div>

          <PortalHeroView summary={summary} />

          <div
            className={
              activeMobileTab === "statistik" ? "block" : "hidden md:block"
            }
          >
            <PortalChartsView
              districtRecaps={dashboard.districtRecaps}
              statusDistribution={dashboard.statusDistribution}
            />
          </div>
        </section>

        <section
          id="peta-sebaran"
          className={`space-y-4 ${activeMobileTab === "peta" ? "block" : "hidden md:block"
            }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#172b24]">
                Peta Sebaran Masjid &amp; Musholla
              </h2>
              <p className="text-sm text-[#64748b]">
                {dashboard.mapPoints.length > 0
                  ? `Menampilkan ${dashboard.mapPoints.length} lokasi terverifikasi dengan koordinat valid.`
                  : "Belum ada koordinat masjid terpublikasi. Peta menampilkan wilayah Kota Tangerang."}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#064d36]" />
                Masjid
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#0b8c87]" />
                Musholla
              </span>
            </div>
          </div>

          <PublicLeafletMap points={dashboard.mapPoints} />
        </section>

        <PortalDirectorySection
          visibleOnMobile={activeMobileTab === "direktori"}
          directory={initialDirectory}
          districtRecaps={dashboard.districtRecaps}
          totalPublishedMosques={summary.totalPublishedMosques}
          totalPublishedMushollas={summary.totalPublishedMushollas}
          onNavigate={handleNavigate}
        />

        <section
          id="tentang"
          className={
            activeMobileTab === "beranda" ? "block" : "hidden md:block"
          }
        >
          <Card title="Tentang TakmirDigital">
            <p className="text-sm leading-relaxed text-[#64748b]">
              TakmirDigital merupakan platform resmi pendataan, verifikasi, dan pemetaan
              masjid serta mushollah yang berhaluan/berkarakter ahlussunnah wal jamaah
              (ASWAJA) yang telah di validasi, registrasi dan dipublikasi oleh Lembaga
              Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang Masa Khidmat
              2026-2031.{" "}
              <strong className="font-bold">
                Data pribadi pengurus tidak ditampilkan pada portal publik demi
                perlindungan privasi.
              </strong>
            </p>
          </Card>
        </section>
      </main>

      <footer
        className={`mt-8 border-t border-[#e2e8f0] bg-white py-6 text-center text-xs text-[#64748b] md:mt-12 ${activeMobileTab === "beranda" ? "block" : "hidden md:block"
          }`}
      >
        &copy; {new Date().getFullYear()} LTMNU Kota Tangerang: TakmirDigital.
      </footer>

      <PortalMobileBottomNav
        activeTab={activeMobileTab}
        onSelectTab={handleSelectMobileTab}
      />
    </div>
  );
}