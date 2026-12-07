"use client";

import {
  Building2,
  ChevronDown,
  ChevronUp,
  Download,
  LogIn,
  MapPin,
  Menu,
  Search,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import type {
  PublicDashboardDTO,
  PublicMosqueDTO,
  PublicWorshipPlaceType,
} from "@/modules/portal/domain/types/PortalTypes";
import { usePortalApi } from "@/modules/portal/presentation/hooks/usePortalApi";
import { PortalNoticeBanner } from "@/sections/portal/atoms/PortalNoticeBanner";
import { PortalChartsView } from "@/sections/portal/molecules/PortalChartsView";
import { PortalHeroView } from "@/sections/portal/molecules/PortalHeroView";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { SelectField } from "@/shared-ui/components/SelectField";
import { TextInput } from "@/shared-ui/components/TextInput";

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
  const { buildExportCsvUrl } = usePortalApi();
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

  const exportUrl = useMemo(
    () =>
      buildExportCsvUrl({
        search: search.trim() || undefined,
        districtCode: districtFilter !== "ALL" ? districtFilter : undefined,
        type:
          typeFilter === "MASJID" || typeFilter === "MUSHOLLA"
            ? (typeFilter as PublicWorshipPlaceType)
            : undefined,
      }),
    [buildExportCsvUrl, districtFilter, search, typeFilter],
  );

  const { summary } = dashboard;
  const totalPublished = summary.totalPublishedMosques + summary.totalPublishedMushollas;

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#172b24]">
      <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-2 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#064d36] text-white sm:h-10 sm:w-10">
              <Building2 className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold leading-tight text-[#064d36]">
                TakmirDigital
              </p>
              <p className="truncate text-[11px] text-[#64748b] sm:text-xs">
                LTMNU Kota Tangerang
              </p>
            </div>
          </Link>

          <nav
            aria-label="Navigasi Portal Publik"
            className="hidden items-center gap-6 text-sm font-medium text-[#172b24] md:flex"
          >
            <a href="#beranda" className="hover:text-[#064d36]">
              Beranda
            </a>
            <a href="#rekap-data" className="hover:text-[#064d36]">
              Statistik &amp; Grafik
            </a>
            <a href="#peta-sebaran" className="hover:text-[#064d36]">
              Peta Sebaran
            </a>
            <a href="#direktori" className="hover:text-[#064d36]">
              Direktori Masjid
            </a>
            <a href="#tentang" className="hover:text-[#064d36]">
              Tentang
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#064d36] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16734f] sm:gap-2 sm:px-4 sm:text-sm"
            >
              <LogIn className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>Login</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#172b24] hover:bg-[#f4f7f5] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.75} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
        {mobileMenuOpen ? (
          <nav
            aria-label="Navigasi Mobile Portal Publik"
            className="flex flex-col gap-1 border-t border-[#e2e8f0] bg-white px-4 py-3 text-sm font-medium text-[#172b24] md:hidden"
          >
            {[
              { href: "#beranda", label: "Beranda" },
              { href: "#rekap-data", label: "Statistik & Grafik" },
              { href: "#peta-sebaran", label: "Peta Sebaran" },
              { href: "#direktori", label: "Direktori Masjid" },
              { href: "#tentang", label: "Tentang" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 py-2 hover:bg-[#eaf5ef] hover:text-[#064d36]"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#e2e8f0] pt-3">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#064d36] px-4 py-2 text-sm font-semibold text-white hover:bg-[#16734f]"
              >
                <LogIn className="h-4 w-4" strokeWidth={1.75} />
                <span>Masuk ke Akun</span>
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-lg border border-[#16734f]/30 bg-[#eaf5ef] px-4 py-2 text-sm font-semibold text-[#064d36] hover:bg-[#eaf5ef]/80"
              >
                Daftar Pengurus Masjid
              </Link>
            </div>
          </nav>
        ) : null}
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
        <section
          id="beranda"
          className="rounded-2xl border border-[#e2e8f0] bg-gradient-to-br from-[#064d36] via-[#16734f] to-[#0b8c87] p-6 text-white shadow-sm sm:p-10"
        >
          <p className="text-xs font-semibold tracking-wide text-[#eaf5ef]">
            Masa Khidmat 2026-2031 · LTMNU Kota Tangerang
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-2xl font-bold tracking-tight sm:text-4xl">
            Portal Data Masjid &amp; Musholla Nahdlatul Ulama Kota Tangerang
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#eaf5ef] sm:text-base">
            Direktori resmi, peta sebaran geospasial, dan rekapitulasi pendataan masjid serta
            musholla terverifikasi oleh Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU).
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#direktori"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#064d36] transition-colors hover:bg-[#eaf5ef]"
            >
              <Search className="h-4 w-4" strokeWidth={1.75} />
              <span>Jelajahi Direktori</span>
            </a>
            <a
              href="#peta-sebaran"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <MapPin className="h-4 w-4" strokeWidth={1.75} />
              <span>Lihat Peta Sebaran</span>
            </a>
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
              Visualisasi sebaran 13 kecamatan dan status verifikasi masjid di Kota Tangerang.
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
            headerAction={
              <a
                href={exportUrl}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#064d36] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#16734f]"
              >
                <Download className="h-4 w-4" strokeWidth={1.75} />
                <span>Unduh Laporan CSV</span>
              </a>
            }
          >
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="relative">
                <TextInput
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
                    <Link
                      href="/register"
                      className="inline-flex min-h-11 items-center rounded-lg bg-[#064d36] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16734f]"
                    >
                      Daftarkan Masjid Sekarang
                    </Link>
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
