"use client";

import { ChevronDown, ChevronUp, LogIn, MapPin, Menu, Search, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type {
  PublicDashboardDTO,
  PublicMosqueDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import { PortalNoticeBanner } from "@/sections/portal/atoms/PortalNoticeBanner";
import { PortalChartsView } from "@/sections/portal/molecules/PortalChartsView";
import { PortalHeroView } from "@/sections/portal/molecules/PortalHeroView";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { SelectField } from "@/shared-ui/components/SelectField";
import { LtmnuLogo } from "@/shared-ui/components/Icons";
import TextField from "@/shared-ui/components/TextField";

const PORTAL_LOGO_SRC = "/assets/image/logo/logo-portal.png";

const PublicLeafletMap = dynamic(
  () => import("@/sections/portal/organisms/PublicLeafletMap").then((mod) => mod.PublicLeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-xl border border-[#e2e8f0] bg-[#f4f7f5] text-sm text-[#64748b]">
        Memuat peta sebaran interaktif...
      </div>
    ),
  },
);

interface PublicPortalWorkspaceProps {
  readonly dashboard: PublicDashboardDTO;
  readonly initialDirectory: readonly PublicMosqueDTO[];
}

const INITIAL_DIRECTORY_LIMIT = 6;

export function PublicPortalWorkspace({ dashboard, initialDirectory }: PublicPortalWorkspaceProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [showAllDirectory, setShowAllDirectory] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const hasActiveFilters = search.trim() !== "" || districtFilter !== "ALL" || typeFilter !== "ALL";

  const filteredDirectory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialDirectory.filter((item) => {
      if (districtFilter !== "ALL" && item.districtCode !== districtFilter) {
        return false;
      }
      if (typeFilter !== "ALL" && item.type !== typeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.ltmnuCode.toLowerCase().includes(q) ||
        item.fullAddress.toLowerCase().includes(q) ||
        item.districtName.toLowerCase().includes(q) ||
        item.subDistrictName.toLowerCase().includes(q)
      );
    });
  }, [districtFilter, initialDirectory, search, typeFilter]);

  const visibleDirectory = useMemo(() => {
    if (showAllDirectory || hasActiveFilters) {
      return filteredDirectory;
    }
    return filteredDirectory.slice(0, INITIAL_DIRECTORY_LIMIT);
  }, [filteredDirectory, hasActiveFilters, showAllDirectory]);

  const handleNavigate = (path: string) => {
    setMobileMenuOpen(false);
    router.push(path);
  };

  const handleScrollToSection = (hash: string) => {
    setMobileMenuOpen(false);
    const target = document.querySelector(hash);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
      return;
    }
    window.location.hash = hash;
  };

  const { summary } = dashboard;
  const totalPublished = summary.totalPublishedMosques + summary.totalPublishedMushollas;

  const navItems = [
    { href: "#beranda", label: "Beranda" },
    { href: "#rekap-data", label: "Statistik & Grafik" },
    { href: "#peta-sebaran", label: "Peta Sebaran" },
    { href: "#direktori", label: "Direktori Masjid" },
    { href: "#tentang", label: "Tentang" },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#172b24]">
      <header
        style={{ backgroundColor: "#064d36" }}
        className="sticky top-0 z-30 border-b border-white/15 text-white shadow-xs"
      >
        <div className="mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-2 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => handleNavigate("/")}
            style={{
              backgroundColor: "transparent",
              border: "none",
              boxShadow: "none",
              color: "#ffffff",
            }}
            className="flex h-auto min-w-0 cursor-pointer items-center justify-start gap-2.5 px-1 py-1 text-left sm:gap-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center sm:h-10 sm:w-10">
              <LtmnuLogo className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0">
              <p
                style={{ color: "#ffffff" }}
                className="truncate font-display text-sm font-bold leading-tight"
              >
                TakmirDigital
              </p>
              <p
                style={{ color: "#d1fae5" }}
                className="truncate text-[11px] sm:text-xs"
              >
                LTMNU Kota Tangerang
              </p>
            </div>
          </Button>

          <nav
            aria-label="Navigasi Portal Publik"
            className="hidden items-center gap-1 text-sm font-medium md:flex"
          >
            {navItems.map((item) => (
              <Button
                key={item.href}
                type="button"
                variant="ghost"
                onClick={() => handleScrollToSection(item.href)}
                style={{
                  backgroundColor: "transparent",
                  border: "none",
                  boxShadow: "none",
                  color: "#ffffff",
                }}
                className="px-3 py-1.5 text-sm font-medium hover:opacity-80"
              >
                {item.label}
              </Button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleNavigate("/login")}
              leftIcon={<LogIn className="h-4 w-4 shrink-0" strokeWidth={1.75} />}
              style={{
                backgroundColor: "#ffffff",
                color: "#064d36",
              }}
              className="min-h-11 px-3 py-2 text-xs font-semibold hover:bg-[#eaf5ef] sm:px-4 sm:text-sm"
            >
              Login
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                color: "#ffffff",
                borderColor: "rgba(255, 255, 255, 0.25)",
              }}
              className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.75} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              )}
            </Button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <nav
            aria-label="Navigasi Mobile Portal Publik"
            style={{ backgroundColor: "#064d36" }}
            className="flex flex-col gap-1 border-t border-white/15 px-4 py-3 text-sm font-medium text-white md:hidden"
          >
            {navItems.map((item) => (
              <Button
                key={item.href}
                type="button"
                variant="ghost"
                onClick={() => handleScrollToSection(item.href)}
                style={{
                  backgroundColor: "transparent",
                  border: "none",
                  boxShadow: "none",
                  color: "#ffffff",
                }}
                className="flex min-h-11 w-full justify-start px-3 py-2 text-left"
              >
                {item.label}
              </Button>
            ))}

            <div className="mt-2 flex flex-col gap-2 border-t border-white/15 pt-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleNavigate("/login")}
                leftIcon={<LogIn className="h-4 w-4" strokeWidth={1.75} />}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#064d36",
                }}
                className="flex min-h-11 w-full justify-center px-4 py-2 text-sm font-semibold"
              >
                Masuk ke Akun
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleNavigate("/register")}
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  color: "#ffffff",
                  borderColor: "rgba(255, 255, 255, 0.3)",
                }}
                className="flex min-h-11 w-full justify-center px-4 py-2 text-sm font-semibold"
              >
                Daftar Pengurus Masjid
              </Button>
            </div>
          </nav>
        ) : null}
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
        <section
          id="beranda"
          className="rounded-2xl border border-[#e2e8f0] bg-gradient-to-br from-[#064d36] via-[#16734f] to-[#0b8c87] p-6 text-white shadow-sm sm:p-10"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 backdrop-blur-xs">
            <span className="text-xs font-medium text-white">
              TakmirDigital • LTMNU Kota Tangerang
            </span>
          </div>

          <h1 className="mt-3 max-w-3xl font-display text-2xl font-bold tracking-tight sm:text-4xl">
            Portal Data Masjid &amp; Musholla Nahdlatul Ulama Kota Tangerang
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#eaf5ef] sm:text-base">
            Direktori resmi, peta sebaran geospasial, dan rekapitulasi pendataan masjid serta
            musholla terverifikasi oleh Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota
            Tangerang.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleScrollToSection("#direktori")}
              leftIcon={<Search className="h-4 w-4" strokeWidth={1.75} />}
              className="min-h-11 bg-white px-4 py-2 text-sm font-semibold text-[#064d36] hover:bg-[#eaf5ef]"
            >
              Jelajahi Direktori
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleScrollToSection("#peta-sebaran")}
              leftIcon={<MapPin className="h-4 w-4" strokeWidth={1.75} />}
              className="min-h-11 border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
            >
              Lihat Peta Sebaran
            </Button>
          </div>
        </section>

        <PortalNoticeBanner
          totalPublished={totalPublished}
          totalVerified={summary.totalVerifiedEntities}
          totalDraft={summary.totalDraftEntities}
          mapPointCount={dashboard.mapPoints.length}
        />

        <section id="rekap-data" className="space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#172b24]">
              Statistik &amp; Grafik Pendataan
            </h2>
            <p className="text-sm text-[#64748b]">
              Visualisasi sebaran 13 kecamatan dan status verifikasi masjid dan musholla di Kota Tangerang.
            </p>
          </div>

          <PortalHeroView summary={summary} />

          <PortalChartsView
            districtRecaps={dashboard.districtRecaps}
            statusDistribution={dashboard.statusDistribution}
          />
        </section>

        <section id="peta-sebaran" className="space-y-4">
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

        <section id="direktori" className="space-y-4">
          <Card
            title="Direktori Masjid & Musholla Terverifikasi"
            subtitle={`Menampilkan ${visibleDirectory.length} dari ${filteredDirectory.length} masjid terpublikasi`}
          >
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="relative">
                <TextField
                  label="Cari Masjid / Alamat"
                  placeholder="Nama masjid, kode LTMNU, kelurahan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Search
                  className="pointer-events-none absolute right-3 bottom-3.5 h-4 w-4 text-[#64748b]"
                  strokeWidth={1.75}
                />
              </div>
              <SelectField
                label="Filter Kecamatan"
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                options={[
                  { value: "ALL", label: "Semua Kecamatan" },
                  ...dashboard.districtRecaps.map((d) => ({
                    value: d.districtCode,
                    label: d.districtName,
                  })),
                ]}
              />
              <SelectField
                label="Jenis Tempat Ibadah"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                options={[
                  { value: "ALL", label: "Semua Jenis" },
                  { value: "MASJID", label: "Masjid" },
                  { value: "MUSHOLLA", label: "Musholla" },
                ]}
              />
            </div>

            {visibleDirectory.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#e2e8f0] bg-[#f4f7f5]/60 px-4 py-12 text-center">
                <p className="font-display text-sm font-semibold text-[#172b24]">
                  {hasActiveFilters
                    ? "Tidak ada masjid yang cocok dengan filter"
                    : "Belum ada masjid terpublikasi saat ini"}
                </p>
                <p className="max-w-md text-xs leading-relaxed text-[#64748b]">
                  {hasActiveFilters
                    ? "Coba ubah kata kunci pencarian atau reset filter kecamatan dan jenis tempat ibadah."
                    : "Pengurus masjid dapat mendaftarkan akun terlebih dahulu, melengkapi profil 5 tahap, dan mengajukan verifikasi ke Admin LTMNU."}
                </p>
                <div className="mt-1 flex flex-wrap justify-center gap-2">
                  {hasActiveFilters ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setSearch("");
                        setDistrictFilter("ALL");
                        setTypeFilter("ALL");
                      }}
                    >
                      Reset Filter
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => handleNavigate("/register")}
                    >
                      Daftarkan Masjid Sekarang
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {visibleDirectory.map((mosque) => (
                    <div
                      key={mosque.id}
                      className="flex flex-col justify-between rounded-xl border border-[#e2e8f0] bg-white p-4 transition-colors hover:border-[#16734f]/40"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <Badge variant={mosque.type === "MASJID" ? "active" : "info"}>
                            {mosque.type}
                          </Badge>
                          <span className="font-mono text-xs text-[#64748b]">
                            {mosque.ltmnuCode}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-[#172b24]">
                          {mosque.name}
                        </h3>
                        <p className="text-xs font-medium text-[#16734f]">
                          Kec. {mosque.districtName} · Kel. {mosque.subDistrictName}
                        </p>
                        <p className="text-xs leading-relaxed text-[#64748b]">
                          {mosque.fullAddress}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#e2e8f0] pt-3 text-xs tabular-nums text-[#64748b]">
                        <span>{mosque.typology ?? "Tipologi Umum"}</span>
                        <span>{mosque.capacity ? `${mosque.capacity} jamaah` : "Kapasitas -"}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {!hasActiveFilters && filteredDirectory.length > INITIAL_DIRECTORY_LIMIT ? (
                  <div className="mt-6 flex justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowAllDirectory((prev) => !prev)}
                      leftIcon={
                        showAllDirectory ? (
                          <ChevronUp className="h-4 w-4" strokeWidth={1.75} />
                        ) : (
                          <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
                        )
                      }
                    >
                      {showAllDirectory
                        ? "Ringkas Direktori"
                        : `Tampilkan Semua (${filteredDirectory.length} Masjid)`}
                    </Button>
                  </div>
                ) : null}
              </>
            )}
          </Card>
        </section>

        <section id="tentang">
          <Card title="Tentang TakmirDigital">
            <p className="text-sm leading-relaxed text-[#64748b]">
              TakmirDigital merupakan platform resmi pendataan, verifikasi, dan pemetaan masjid
              serta musholla di bawah naungan Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Pengurus
              Cabang Nahdlatul Ulama Kota Tangerang Masa Khidmat 2026-2031. Data pribadi pengurus
              tidak ditampilkan pada portal publik demi perlindungan privasi.
            </p>
          </Card>
        </section>
      </main>

      <footer className="mt-12 border-t border-[#e2e8f0] bg-white py-6 text-center text-xs text-[#64748b]">
        &copy; {new Date().getFullYear()} LTMNU Kota Tangerang: TakmirDigital.
      </footer>
    </div>
  );
}