"use client";

import {
  Building2,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  IdCard,
  MapPin,
  Printer,
  Share2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { useEffect, useMemo, useState } from "react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { Button } from "@/shared-ui/components/Button";
import { ModalDialog } from "@/shared-ui/components/ModalDialog";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

interface SuperAdminPublicationsWorkspaceProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

type PublicationDecision = "DISETUJUI" | "DITOLAK";

function getPubPill(status: string): {
  readonly label: string;
  readonly className: string;
} {
  switch (status) {
    case "DISETUJUI":
      return {
        label: "Disetujui",
        className: "bg-[#eaf5ef] text-[#16734f] border border-[#bbf7d0]",
      };
    case "MENUNGGU_PERSETUJUAN":
      return {
        label: "Menunggu Publikasi",
        className: "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]",
      };
    case "DITOLAK":
      return {
        label: "Ditolak",
        className: "bg-[#fee2e2] text-[#b91c1c] border border-[#fecaca]",
      };
    default:
      return {
        label: "Belum Diajukan",
        className: "bg-[#f1f5f9] text-[#475569] border border-[#e2e8f0]",
      };
  }
}

export function SuperAdminPublicationsWorkspace({
  initialMosques,
}: SuperAdminPublicationsWorkspaceProps) {
  const mosquesApi = useMosquesApi();
  const router = useRouter();
  const [mosques, setMosques] = useState<AdminMosqueSummaryDTO[]>(() => [...initialMosques]);
  const [search, setSearch] = useState("");
  const [pubFilter, setPubFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string>(initialMosques[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDecision, setPendingDecision] = useState<PublicationDecision | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const kpis = useMemo(() => {
    const total = mosques.length;
    const waiting = mosques.filter(
      (m) =>
        m.publicationStatus === "MENUNGGU_PERSETUJUAN" || m.publicationStatus === "BELUM_DIAJUKAN",
    ).length;
    const approved = mosques.filter((m) => m.publicationStatus === "DISETUJUI").length;
    const rejected = mosques.filter((m) => m.publicationStatus === "DITOLAK").length;
    return { total, waiting, approved, rejected };
  }, [mosques]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mosques.filter((m) => {
      if (pubFilter !== "ALL" && m.publicationStatus !== pubFilter) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.ltmnuCode.toLowerCase().includes(q) ||
        m.districtName.toLowerCase().includes(q)
      );
    });
  }, [mosques, pubFilter, search]);

  const selected = useMemo(
    () => filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  useEffect(() => {
    if (!selected) {
      setQrDataUrl("");
      return;
    }
    let active = true;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://takmir.ltmnu.or.id";
    const verifyUrl = `${origin}/?search=${encodeURIComponent(selected.ltmnuCode)}`;

    QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: "H",
      margin: 1,
      width: 320,
      color: {
        dark: "#0b1f16",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });

    return () => {
      active = false;
    };
  }, [selected]);

  const handleDownloadPng = () => {
    if (!selected || !qrDataUrl) return;
    const anchor = document.createElement("a");
    anchor.href = qrDataUrl;
    anchor.download = `QR-${selected.ltmnuCode}.png`;
    anchor.click();
  };

  const handleCopyProfileLink = async () => {
    if (!selected) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://takmir.ltmnu.or.id";
    const profileUrl = `${origin}/?search=${encodeURIComponent(selected.ltmnuCode)}`;
    try {
      await navigator.clipboard.writeText(profileUrl);
      showSuccessToast("Tautan profil masjid berhasil disalin.");
    } catch {
      showErrorToast("Gagal menyalin tautan profil ke clipboard.");
    }
  };

  const handleOpenModal = (decision: PublicationDecision) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    if (!selected) return;
    if (notes.trim().length < 5) {
      setErrorMessage("Catatan keputusan publikasi wajib diisi minimal 5 karakter.");
      return;
    }
    setPendingDecision(decision);
  };

  const handleConfirm = async () => {
    if (!selected || !pendingDecision) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await mosquesApi.superAdminDecidePublication(
        selected.id,
        pendingDecision,
        notes.trim(),
      );
      if (!result.ok) {
        setErrorMessage(result.message ?? "Gagal memproses keputusan publikasi.");
        setPendingDecision(null);
        return;
      }

      setMosques((prev) =>
        prev.map((m) => (m.id === selected.id ? { ...m, publicationStatus: pendingDecision } : m)),
      );
      setSuccessMessage(
        pendingDecision === "DISETUJUI"
          ? `${selected.name} kini resmi dipublikasikan ke portal publik dan Kartu QR siap dicetak.`
          : `Publikasi ${selected.name} ditolak.`,
      );
      setNotes("");
      setPendingDecision(null);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  const registrationYear = selected?.verifiedAt
    ? new Date(selected.verifiedAt).getFullYear()
    : new Date().getFullYear();

  const shareText = selected
    ? encodeURIComponent(
        `Profil Resmi ${selected.name} (${selected.ltmnuCode}) - LTMNU Kota Tangerang: ${
          typeof window !== "undefined" ? window.location.origin : "https://takmir.ltmnu.or.id"
        }/?search=${encodeURIComponent(selected.ltmnuCode)}`,
      )
    : "";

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
              Terverifikasi
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.total}</p>
            <p className="text-[11px] text-[#64748b]">Jumlah terverifikasi</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fef3c7] text-[#d97706]">
            <Clock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Menunggu Publikasi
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
              Sudah Dipublikasikan
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.approved}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fee2e2] text-[#dc2626]">
            <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Ditolak
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.rejected}</p>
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
        {/* Left: Daftar Masjid Menunggu Publikasi */}
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-4">
          <h2 className="text-base font-bold text-[#172b24]">Daftar Masjid Menunggu Publikasi</h2>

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
              aria-label="Filter status publikasi"
              value={pubFilter}
              onChange={(e) => setPubFilter(e.target.value)}
              className="min-h-10 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-medium text-[#172b24] focus:border-[#16734f] focus:outline-none"
            >
              <option value="ALL">Semua Status</option>
              <option value="MENUNGGU_PERSETUJUAN">Menunggu Publikasi</option>
              <option value="DISETUJUI">Disetujui</option>
              <option value="DITOLAK">Ditolak</option>
              <option value="BELUM_DIAJUKAN">Belum Diajukan</option>
            </select>
          </div>

          <div className="mt-4 max-h-[580px] space-y-2.5 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e2e8f0] p-6 text-center text-sm text-[#64748b]">
                Tidak ada masjid terverifikasi yang cocok dengan filter.
              </div>
            ) : (
              filtered.map((mosque) => {
                const isActive = selected?.id === mosque.id;
                const pill = getPubPill(mosque.publicationStatus);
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
                    <p className="mt-0.5 text-xs text-[#64748b]">Kec. {mosque.districtName}</p>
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
        </section>

        {/* Right: Detail Publikasi Masjid */}
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#172b24]">Detail Publikasi Masjid</h2>
            {selected ? (
              <Link
                href={`/dashboard/mosques/${selected.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#064d36] transition-colors hover:bg-[#eaf5ef]"
              >
                <span>Lihat Profil</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          {selected ? (
            <div className="mt-4 space-y-4">
              {/* Identity Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2e8f0] pb-4">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
                    <Building2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-[#172b24]">{selected.name}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748b]">
                      <span className="rounded bg-[#eef2ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1d4ed8]">
                        {selected.ltmnuCode}
                      </span>
                      <span>Kec. {selected.districtName}</span>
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
                    getPubPill(selected.publicationStatus).className
                  }`}
                >
                  {getPubPill(selected.publicationStatus).label}
                </span>
              </div>

              {/* Ringkasan Profil Masjid */}
              <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                <h4 className="text-sm font-bold text-[#172b24]">Ringkasan Profil Masjid</h4>
                <dl className="mt-2.5 space-y-1.5 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    <dt className="text-[#64748b]">Nama Masjid:</dt>
                    <dd className="font-semibold text-[#172b24]">{selected.name}</dd>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <dt className="text-[#64748b]">ID Registrasi:</dt>
                    <dd className="font-mono font-semibold text-[#172b24]">{selected.ltmnuCode}</dd>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <dt className="text-[#64748b]">Kecamatan:</dt>
                    <dd className="font-semibold text-[#172b24]">{selected.districtName}</dd>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <dt className="text-[#64748b]">Alamat:</dt>
                    <dd className="font-semibold text-[#172b24]">
                      {selected.fullAddress?.trim()
                        ? selected.fullAddress
                        : `Kel. ${selected.subDistrictName}, Kec. ${selected.districtName}, Kota Tangerang`}
                    </dd>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <dt className="text-[#64748b]">Status Verifikasi:</dt>
                    <dd className="font-semibold text-[#16734f]">Terverifikasi</dd>
                  </div>
                </dl>
              </div>

              {/* QR Preview Card + Generate & Kelola QR Code */}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                {/* Landscape QR Card Preview */}
                <div className="xl:col-span-8">
                  <article
                    aria-label="Pratinjau Kartu QR Code Masjid LTMNU"
                    className="flex flex-col overflow-hidden rounded-[18px] border-[3px] border-[#064d36] bg-white shadow-sm"
                  >
                    <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-12">
                      {/* Left Column */}
                      <div className="flex min-w-0 flex-col justify-between gap-3 sm:col-span-7">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-[#064d36] text-white">
                            <span className="text-[8px] font-bold tracking-widest">LTM</span>
                            <span className="font-display text-sm font-extrabold leading-none tracking-wider">
                              NU
                            </span>
                          </div>
                          <div className="h-9 w-0.5 shrink-0 bg-[#064d36]" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="font-display text-base font-extrabold leading-none text-[#064d36]">
                              LTM NU
                            </p>
                            <p className="mt-0.5 text-[10px] font-bold tracking-wide text-[#172b24] uppercase">
                              KOTA TANGERANG
                            </p>
                            <p className="text-[8px] font-medium text-[#475569] uppercase">
                              LEMBAGA TA&apos;MIR MASJID NAHDLATUL ULAMA
                            </p>
                          </div>
                        </div>

                        <div className="min-w-0 text-center sm:text-left">
                          <h3 className="break-words font-display text-lg font-extrabold leading-tight text-[#064d36] uppercase">
                            {selected.name}
                          </h3>
                          <div className="my-1.5 flex items-center gap-1.5" aria-hidden="true">
                            <span className="h-px flex-1 bg-[#064d36]/40" />
                            <span className="h-1.5 w-1.5 rounded-full bg-[#064d36]" />
                            <span className="h-px flex-1 bg-[#064d36]/40" />
                          </div>
                          <p className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-[#172b24] sm:justify-start">
                            <MapPin
                              className="h-3.5 w-3.5 shrink-0 text-[#064d36]"
                              aria-hidden="true"
                            />
                            <span>{selected.districtName}, Kota Tangerang, Banten</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-lg bg-[#064d36] px-3 py-2 text-white">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white">
                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 leading-tight">
                            <p className="text-[10px] font-extrabold tracking-wide uppercase">
                              TERDAFTAR &amp; TERVERIFIKASI
                            </p>
                          </div>
                        </div>

                        <div className="divide-y divide-[#cbd5e1] rounded-lg border border-[#e2e8f0] bg-[#eef5f0] px-3 py-1.5 text-[10px]">
                          <div className="flex items-center justify-between gap-2 py-1">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#475569] uppercase">
                              <IdCard className="h-3 w-3 text-[#064d36]" aria-hidden="true" />
                              ID REGISTRASI
                            </span>
                            <span className="font-mono font-bold text-[#0b1f16]">
                              {selected.ltmnuCode}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 py-1">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#475569] uppercase">
                              <Calendar className="h-3 w-3 text-[#064d36]" aria-hidden="true" />
                              TAHUN REGISTRASI
                            </span>
                            <span className="tabular-nums font-bold text-[#0b1f16]">
                              {registrationYear}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 py-1">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#475569] uppercase">
                              <ShieldCheck className="h-3 w-3 text-[#064d36]" aria-hidden="true" />
                              STATUS
                            </span>
                            <span className="font-bold text-[#064d36] uppercase">TERDAFTAR</span>
                          </div>
                        </div>
                      </div>

                      {/* Right QR Column */}
                      <div className="flex flex-col overflow-hidden rounded-xl border-2 border-[#064d36] bg-white sm:col-span-5">
                        <div className="bg-[#064d36] px-3 py-2 text-center">
                          <p className="font-display text-xs font-extrabold tracking-wide text-white uppercase">
                            SCAN DISINI
                          </p>
                        </div>
                        <div className="flex flex-1 flex-col items-center justify-center gap-2.5 p-3">
                          <div className="relative flex h-32 w-32 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white p-1.5">
                            {qrDataUrl ? (
                              <Image
                                src={qrDataUrl}
                                alt={`QR Code ${selected.name}`}
                                width={128}
                                height={128}
                                unoptimized
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <div className="h-full w-full animate-pulse rounded bg-[#f1f5f9]" />
                            )}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute flex h-7 w-7 flex-col items-center justify-center rounded border border-white bg-[#064d36] text-[8px] font-extrabold text-white shadow-xs"
                            >
                              NU
                            </div>
                          </div>
                          <div className="w-full rounded-full bg-[#064d36] px-2.5 py-1 text-center">
                            <p className="truncate font-mono text-[10px] font-bold text-white">
                              {selected.ltmnuCode}
                            </p>
                          </div>
                          <p className="text-center text-[9px] text-[#64748b]">
                            Scan QR Code untuk melihat profil data masjid
                          </p>
                        </div>
                      </div>
                    </div>

                    <footer className="flex flex-wrap items-center justify-between gap-2 bg-[#064d36] px-4 py-2 text-[10px] font-medium text-white">
                      <span className="italic">
                        &ldquo;Memakmurkan Masjid, Dimakmurkan Masjid&rdquo;
                      </span>
                      <span className="font-semibold">www.ltmnukotatangerang.com</span>
                    </footer>
                  </article>
                </div>

                {/* Right: Generate & Kelola QR Code */}
                <div className="flex flex-col justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 xl:col-span-4">
                  <div>
                    <h4 className="text-sm font-bold text-[#172b24]">
                      Generate &amp; Kelola QR Code
                    </h4>
                    <div className="mt-3 flex flex-col gap-2">
                      <button
                        type="button"
                        disabled={!qrDataUrl}
                        onClick={handleDownloadPng}
                        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#16734f] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#064d36] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unduh QR Code (PNG)</span>
                      </button>

                      {selected.publicationStatus === "DISETUJUI" ? (
                        <Link
                          href={`/dashboard/qr-card?mosqueId=${selected.id}`}
                          className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-semibold text-[#172b24] transition-colors hover:bg-[#f1f5f9]"
                        >
                          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unduh PDF / Cetak</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          disabled
                          title="Tersedia setelah publikasi disetujui"
                          className="inline-flex min-h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-semibold text-[#94a3b8]"
                        >
                          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unduh PDF / Cetak</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleCopyProfileLink()}
                        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-semibold text-[#172b24] transition-colors hover:bg-[#f1f5f9]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Salin Tautan Profil</span>
                      </button>

                      <a
                        href={`https://wa.me/?text=${shareText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-semibold text-[#172b24] transition-colors hover:bg-[#f1f5f9]"
                      >
                        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bagikan ke WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  <p className="mt-3 text-[11px] leading-relaxed text-[#64748b]">
                    QR Code hanya aktif di portal publik setelah status publikasi disetujui.
                  </p>
                </div>
              </div>

              {/* Keputusan Publikasi */}
              <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
                <h4 className="text-sm font-bold text-[#172b24]">Keputusan Publikasi</h4>
                <textarea
                  aria-label="Catatan keputusan publikasi"
                  rows={2}
                  placeholder="Tuliskan catatan persetujuan atau alasan penolakan publikasi (wajib minimal 5 karakter)..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-2.5 w-full rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 text-xs text-[#172b24] placeholder:text-[#94a3b8] focus:border-[#16734f] focus:bg-white focus:outline-none"
                />

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleOpenModal("DISETUJUI")}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#16734f] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#064d36]"
                  >
                    <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Setujui &amp; Publikasikan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenModal("DITOLAK")}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2 text-xs font-semibold text-[#dc2626] transition-colors hover:bg-[#fee2e2]"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Tolak Publikasi</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[#64748b]">
              Pilih masjid terverifikasi di sebelah kiri untuk mengelola status publikasinya.
            </div>
          )}
        </section>
      </div>

      <ModalDialog
        isOpen={pendingDecision !== null}
        title={
          pendingDecision === "DISETUJUI"
            ? "Konfirmasi Publikasi Masjid"
            : "Konfirmasi Penolakan Publikasi"
        }
        onClose={() => {
          if (!isSubmitting) setPendingDecision(null);
        }}
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setPendingDecision(null)}
            >
              Batal
            </Button>
            <Button
              variant={pendingDecision === "DISETUJUI" ? "primary" : "danger"}
              isLoading={isSubmitting}
              onClick={() => void handleConfirm()}
            >
              Ya, Simpan Keputusan
            </Button>
          </div>
        }
      >
        <p className="text-sm text-[#172b24]">
          {pendingDecision === "DISETUJUI"
            ? `Profil ${selected?.name ?? ""} akan ditandai DISETUJUI untuk tampil pada direktori publik TakmirDigital dan Kartu QR Code akan diterbitkan.`
            : `Publikasi untuk ${selected?.name ?? ""} akan ditolak dan dicatat di Audit Log.`}
        </p>
      </ModalDialog>
    </div>
  );
}
