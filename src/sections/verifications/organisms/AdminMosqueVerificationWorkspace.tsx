"use client";

import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Play,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";

interface AdminMosqueVerificationWorkspaceProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

type DetailTabKey =
  | "identity"
  | "affiliation"
  | "typology"
  | "location"
  | "history"
  | "documentation";

type StatusFilterValue =
  | "ALL"
  | "MENUNGGU_VERIFIKASI"
  | "PERLU_REVISI"
  | "TERVERIFIKASI"
  | "DITOLAK";

const DETAIL_TABS: readonly { readonly key: DetailTabKey; readonly label: string }[] = [
  { key: "identity", label: "Identitas & Registrasi" },
  { key: "affiliation", label: "Afiliasi & Ke-NU-an" },
  { key: "typology", label: "Tipologi & Karakteristik" },
  { key: "location", label: "Lokasi & Kontak" },
  { key: "history", label: "Sejarah & Kepemilikan" },
  { key: "documentation", label: "Dokumentasi" },
];

const WAITING_STATUSES = new Set<string>(["DIAJUKAN", "DALAM_PEMERIKSAAN", "DIREKOMENDASIKAN"]);

function getStatusPill(status: string): {
  readonly label: string;
  readonly className: string;
} {
  switch (status) {
    case "TERVERIFIKASI":
      return {
        label: "Terverifikasi",
        className: "bg-[#eaf5ef] text-[#16734f] border border-[#bbf7d0]",
      };
    case "DIREKOMENDASIKAN":
      return {
        label: "Direkomendasikan",
        className: "bg-[#e0f2fe] text-[#0369a1] border border-[#bae6fd]",
      };
    case "DIAJUKAN":
    case "DALAM_PEMERIKSAAN":
      return {
        label: "Menunggu Verifikasi",
        className: "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]",
      };
    case "PERLU_REVISI":
      return {
        label: "Perlu Perbaikan",
        className: "bg-[#fee2e2] text-[#b91c1c] border border-[#fecaca]",
      };
    case "DITOLAK":
      return {
        label: "Ditolak",
        className: "bg-[#fee2e2] text-[#991b1b] border border-[#fecaca]",
      };
    default:
      return {
        label: status.replaceAll("_", " "),
        className: "bg-[#f1f5f9] text-[#475569] border border-[#e2e8f0]",
      };
  }
}

function formatDateShort(raw: Date | string): string {
  const date = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function AdminMosqueVerificationWorkspace({
  initialMosques,
}: AdminMosqueVerificationWorkspaceProps) {
  const mosquesApi = useMosquesApi();
  const router = useRouter();
  const [mosques, setMosques] = useState<AdminMosqueSummaryDTO[]>(() => [...initialMosques]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("ALL");
  const [selectedId, setSelectedId] = useState<string>(initialMosques[0]?.id ?? "");
  const [activeTab, setActiveTab] = useState<DetailTabKey>("identity");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const kpis = useMemo(() => {
    const total = mosques.length;
    const waiting = mosques.filter((m) => WAITING_STATUSES.has(m.verificationStatus)).length;
    const verified = mosques.filter((m) => m.verificationStatus === "TERVERIFIKASI").length;
    const revision = mosques.filter((m) => m.verificationStatus === "PERLU_REVISI").length;
    return { total, waiting, verified, revision };
  }, [mosques]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mosques.filter((m) => {
      if (statusFilter === "MENUNGGU_VERIFIKASI" && !WAITING_STATUSES.has(m.verificationStatus)) {
        return false;
      }
      if (
        statusFilter !== "ALL" &&
        statusFilter !== "MENUNGGU_VERIFIKASI" &&
        m.verificationStatus !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.ltmnuCode.toLowerCase().includes(q) ||
        m.districtName.toLowerCase().includes(q)
      );
    });
  }, [mosques, search, statusFilter]);

  const selected = useMemo(
    () => filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  const handleStartReview = async () => {
    if (!selected) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    const result = await mosquesApi.startReview(selected.id);
    if (!result.ok) {
      setErrorMessage(result.message ?? "Gagal memulai pemeriksaan berkas.");
      return;
    }
    setMosques((prev) =>
      prev.map((m) =>
        m.id === selected.id ? { ...m, verificationStatus: "DALAM_PEMERIKSAAN" } : m,
      ),
    );
    setSuccessMessage(`Pemeriksaan untuk ${selected.name} dimulai.`);
    router.refresh();
  };

  const handleRecommend = async (decision: "DIREKOMENDASIKAN" | "PERLU_REVISI") => {
    if (!selected) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    const trimmedNotes =
      notes.trim() ||
      (decision === "DIREKOMENDASIKAN"
        ? "Berkas lengkap dan sesuai untuk diteruskan ke Super Admin."
        : "");
    if (trimmedNotes.length < 5) {
      setErrorMessage(
        "Catatan pemeriksaan wajib diisi minimal 5 karakter sebelum mengembalikan revisi.",
      );
      return;
    }

    const result = await mosquesApi.submitRecommendation(selected.id, decision, trimmedNotes);
    if (!result.ok) {
      setErrorMessage(result.message ?? "Gagal menyimpan hasil pemeriksaan.");
      return;
    }

    setMosques((prev) =>
      prev.map((m) => (m.id === selected.id ? { ...m, verificationStatus: decision } : m)),
    );
    setSuccessMessage(
      decision === "DIREKOMENDASIKAN"
        ? `${selected.name} disetujui dan direkomendasikan ke Super Admin.`
        : `${selected.name} dikembalikan kepada pengurus untuk perbaikan.`,
    );
    setNotes("");
    router.refresh();
  };

  const completionPct = selected ? Math.min(100, Math.max(0, selected.completionPercentage)) : 0;
  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - completionPct / 100);
  const hasCoordinates =
    typeof selected?.latitude === "number" &&
    Number.isFinite(selected.latitude) &&
    typeof selected?.longitude === "number" &&
    Number.isFinite(selected.longitude);

  return (
    <div className="space-y-5">
      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
            <Users className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Total Pendaftaran
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.total}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fef3c7] text-[#d97706]">
            <Clock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Menunggu Verifikasi
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.waiting}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
            <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Terverifikasi
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.verified}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fee2e2] text-[#dc2626]">
            <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Perlu Perbaikan
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.revision}</p>
          </div>
        </div>
      </section>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="rounded-xl border border-[#bbf7d0] bg-[#eaf5ef] px-4 py-3 text-sm text-[#064d36]"
        >
          {successMessage}
        </div>
      ) : null}

      {/* Master-Detail 2-Column Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Daftar Pendaftaran Masjid */}
        <section className="flex flex-col rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="text-base font-bold text-[#172b24]">Daftar Pendaftaran Masjid</h2>

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="search"
              aria-label="Cari nama masjid atau ID"
              placeholder="Cari nama masjid atau ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-h-10 flex-1 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-xs text-[#172b24] placeholder:text-[#94a3b8] focus:border-[#16734f] focus:outline-none"
            />
            <select
              aria-label="Filter status pendaftaran"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilterValue)}
              className="min-h-10 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-medium text-[#172b24] focus:border-[#16734f] focus:outline-none"
            >
              <option value="ALL">Semua Status</option>
              <option value="MENUNGGU_VERIFIKASI">Menunggu Verifikasi</option>
              <option value="PERLU_REVISI">Perlu Perbaikan</option>
              <option value="TERVERIFIKASI">Terverifikasi</option>
              <option value="DITOLAK">Ditolak</option>
            </select>
          </div>

          <div className="mt-4 max-h-[520px] flex-1 space-y-2.5 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e2e8f0] p-6 text-center text-sm text-[#64748b]">
                Tidak ada pendaftaran masjid yang sesuai filter.
              </div>
            ) : (
              filtered.map((mosque) => {
                const isActive = selected?.id === mosque.id;
                const pill = getStatusPill(mosque.verificationStatus);
                return (
                  <button
                    key={mosque.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(mosque.id);
                      setErrorMessage(null);
                    }}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                      isActive
                        ? "border-[#16734f] bg-[#eef8f2]"
                        : "border-[#e2e8f0] bg-white hover:bg-[#f8fafc]"
                    }`}
                  >
                    <p className="truncate text-sm font-bold text-[#172b24]">
                      {mosque.ltmnuCode} · {mosque.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748b]">
                      {mosque.districtName} · {formatDateShort(mosque.updatedAt)}
                    </p>
                    <div className="mt-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${pill.className}`}
                      >
                        {pill.label}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <p className="mt-3 text-[11px] text-[#64748b]">Pilih pendaftaran untuk melihat detail</p>
        </section>

        {/* Right: Detail Verifikasi Pendaftaran */}
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#172b24]">Detail Verifikasi Pendaftaran</h2>
            {selected ? (
              <Link
                href={`/dashboard/mosques/${selected.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#064d36] transition-colors hover:bg-[#eaf5ef]"
              >
                <span>Detail Lengkap</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          {selected ? (
            <div className="mt-4 space-y-4">
              {/* Identity Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
                    <Building2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-[#172b24]">{selected.name}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-[#eef2ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1d4ed8]">
                        {selected.ltmnuCode}
                      </span>
                      <span className="rounded bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                        {selected.districtName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748b]">
                      {selected.fullAddress?.trim()
                        ? selected.fullAddress
                        : `Kel. ${selected.subDistrictName}, Kec. ${selected.districtName}, Kota Tangerang`}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold ${
                    getStatusPill(selected.verificationStatus).className
                  }`}
                >
                  {getStatusPill(selected.verificationStatus).label}
                </span>
              </div>

              {/* 6 Interactive Tabs */}
              <div
                role="tablist"
                aria-label="Tab detail verifikasi masjid"
                className="flex flex-wrap gap-1 border-b border-[#e2e8f0]"
              >
                {DETAIL_TABS.map((tab) => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.key)}
                      className={`border-b-2 px-2.5 py-2 text-xs font-semibold transition-colors ${
                        isActive
                          ? "border-[#16734f] text-[#16734f]"
                          : "border-transparent text-[#64748b] hover:text-[#172b24]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab Content + Kelengkapan Data Wajib */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 md:col-span-7">
                  {activeTab === "identity" ? (
                    <div className="space-y-2 text-xs">
                      <h4 className="text-sm font-bold text-[#172b24]">
                        Identitas &amp; Registrasi
                      </h4>
                      <p>
                        <span className="text-[#64748b]">Nama Masjid: </span>
                        <span className="font-semibold text-[#172b24]">{selected.name}</span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Jenis Tempat Ibadah: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.type === "MUSHOLLA" ? "Musholla" : "Masjid"}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Tahun Berdiri: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.foundedYear ?? "Belum diisi"}
                        </span>
                      </p>
                    </div>
                  ) : null}

                  {activeTab === "affiliation" ? (
                    <div className="space-y-2 text-xs">
                      <h4 className="text-sm font-bold text-[#172b24]">Afiliasi &amp; Ke-NU-an</h4>
                      <p>
                        <span className="text-[#64748b]">Afiliasi: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.keNuanIdentity?.trim() || "Belum diisi"}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Pedoman Fiqh: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.fiqhMadzhab?.trim() || "Belum diisi"}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Pedoman Aqidah: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.aqidahGuideline?.trim() || "Belum diisi"}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Rujukan Tasawuf: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.tasawufReference?.trim() || "Belum diisi"}
                        </span>
                      </p>
                    </div>
                  ) : null}

                  {activeTab === "typology" ? (
                    <div className="space-y-2 text-xs">
                      <h4 className="text-sm font-bold text-[#172b24]">
                        Tipologi &amp; Karakteristik
                      </h4>
                      <p>
                        <span className="text-[#64748b]">Tipologi: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.typology?.trim() || "Belum diisi"}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Kapasitas: </span>
                        <span className="font-semibold text-[#172b24]">
                          {typeof selected.capacity === "number"
                            ? `${selected.capacity} jamaah`
                            : "Belum diisi"}
                        </span>
                      </p>
                    </div>
                  ) : null}

                  {activeTab === "location" ? (
                    <div className="space-y-2 text-xs">
                      <h4 className="text-sm font-bold text-[#172b24]">Lokasi &amp; Kontak</h4>
                      <p>
                        <span className="text-[#64748b]">Kecamatan: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.districtName}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Alamat: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.fullAddress?.trim() ||
                            `Kel. ${selected.subDistrictName}, Kec. ${selected.districtName}`}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Koordinat: </span>
                        <span className="font-semibold text-[#172b24]">
                          {hasCoordinates ? "Tersedia" : "Belum diisi"}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Kontak: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.phone?.trim() || selected.email?.trim() || "Belum diisi"}
                        </span>
                      </p>
                    </div>
                  ) : null}

                  {activeTab === "history" ? (
                    <div className="space-y-2 text-xs">
                      <h4 className="text-sm font-bold text-[#172b24]">
                        Sejarah &amp; Kepemilikan
                      </h4>
                      <p>
                        <span className="text-[#64748b]">Status Kepemilikan: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.landStatus?.trim() || "Belum diisi"}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Status Bangunan: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.buildingStatus?.trim() || "Belum diisi"}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#64748b]">Sejarah: </span>
                        <span className="font-semibold text-[#172b24]">
                          {selected.history?.trim() || "Belum diisi"}
                        </span>
                      </p>
                    </div>
                  ) : null}

                  {activeTab === "documentation" ? (
                    <div className="space-y-2 text-xs">
                      <h4 className="text-sm font-bold text-[#172b24]">Dokumentasi</h4>
                      <p className="flex items-center gap-1.5 text-[#172b24]">
                        <FileText className="h-3.5 w-3.5 text-[#16734f]" aria-hidden="true" />
                        <span>
                          Dokumentasi: Foto masjid dan dokumen pendukung (
                          {selected.documentCount ?? 0} berkas terunggah)
                        </span>
                      </p>
                      <Link
                        href={`/dashboard/mosques/${selected.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#16734f] hover:underline"
                      >
                        <span>Lihat berkas di Detail Masjid</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : null}
                </div>

                {/* Kelengkapan Data Wajib */}
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 md:col-span-5">
                  <h4 className="text-xs font-bold text-[#172b24]">Kelengkapan Data Wajib</h4>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative h-14 w-14 shrink-0">
                      <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
                        <circle
                          cx="30"
                          cy="30"
                          r={ringRadius}
                          fill="none"
                          stroke="#e2e8f0"
                          strokeWidth="6"
                        />
                        <circle
                          cx="30"
                          cy="30"
                          r={ringRadius}
                          fill="none"
                          stroke="#16734f"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                        />
                      </svg>
                      <span className="tabular-nums absolute inset-0 flex items-center justify-center text-xs font-bold text-[#172b24]">
                        {completionPct}%
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#172b24]">
                        {completionPct >= 100
                          ? "Semua pertanyaan wajib telah diisi"
                          : "Kelengkapan profil masjid"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#64748b]">
                        Terisi {completionPct}% dari seluruh isian wajib.
                      </p>
                    </div>
                  </div>
                  <p className="mt-2.5 text-[10px] leading-relaxed text-[#64748b]">
                    Kelengkapan dihitung otomatis dari isian wajib pada seluruh tab Profil Masjid.
                  </p>
                </div>
              </div>

              {/* Bottom Verification Actions */}
              {selected.verificationStatus === "DIAJUKAN" ? (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
                  <p className="text-xs text-[#64748b]">
                    Mulai pemeriksaan berkas sebelum memberikan rekomendasi verifikasi.
                  </p>
                  <button
                    type="button"
                    disabled={mosquesApi.isSubmitting}
                    onClick={() => void handleStartReview()}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#16734f] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#064d36] disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mulai Pemeriksaan</span>
                  </button>
                </div>
              ) : selected.verificationStatus === "DALAM_PEMERIKSAAN" ? (
                <div className="space-y-3 border-t border-[#e2e8f0] pt-4">
                  <textarea
                    aria-label="Catatan pemeriksaan Admin LTMNU"
                    rows={2}
                    placeholder="Catatan pemeriksaan (opsional untuk rekomendasi, wajib minimal 5 karakter jika dikembalikan untuk perbaikan)..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 text-xs text-[#172b24] placeholder:text-[#94a3b8] focus:border-[#16734f] focus:bg-white focus:outline-none"
                  />
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={mosquesApi.isSubmitting}
                      onClick={() => void handleRecommend("DIREKOMENDASIKAN")}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#16734f] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#064d36] disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Setujui &amp; Rekomendasikan</span>
                    </button>
                    <button
                      type="button"
                      disabled={mosquesApi.isSubmitting}
                      onClick={() => void handleRecommend("PERLU_REVISI")}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-2 text-xs font-semibold text-[#b45309] transition-colors hover:bg-[#fef3c7] disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Kembalikan untuk Perbaikan</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-xs text-[#475569]">
                  <span className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="h-4 w-4 text-[#16734f]" aria-hidden="true" />
                    Status saat ini: {getStatusPill(selected.verificationStatus).label}.
                  </span>
                  <Link
                    href={`/dashboard/mosques/${selected.id}`}
                    className="font-semibold text-[#16734f] hover:underline"
                  >
                    Lihat Riwayat &amp; Detail
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[#64748b]">
              Pilih pendaftaran di sebelah kiri untuk melihat detail verifikasi.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
