"use client";

import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { Button } from "@/shared-ui/components/Button";
import { ModalDialog } from "@/shared-ui/components/ModalDialog";

interface SuperAdminApprovalsWorkspaceProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

type ApprovalDecision = "TERVERIFIKASI" | "PERLU_REVISI" | "DITOLAK";
type StatusFilterValue =
  | "ALL"
  | "MENUNGGU_PERSETUJUAN"
  | "DIREKOMENDASIKAN"
  | "TERVERIFIKASI"
  | "PERLU_REVISI"
  | "DITOLAK";

const PENDING_STATUSES = new Set<string>(["DIREKOMENDASIKAN", "DALAM_PEMERIKSAAN", "DIAJUKAN"]);

function getStatusPill(status: string): {
  readonly label: string;
  readonly className: string;
} {
  switch (status) {
    case "DIREKOMENDASIKAN":
      return {
        label: "Siap Disahkan",
        className: "bg-[#eaf5ef] text-[#064d36] border border-[#bbf7d0]",
      };
    case "DALAM_PEMERIKSAAN":
    case "DIAJUKAN":
      return {
        label: "Menunggu Persetujuan",
        className: "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]",
      };
    case "TERVERIFIKASI":
      return {
        label: "Terverifikasi",
        className: "bg-[#eaf5ef] text-[#16734f] border border-[#bbf7d0]",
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

function getWorshipPlaceLabel(type: string): string {
  return type === "MUSHOLLA" ? "Musholla" : "Masjid";
}

export function SuperAdminApprovalsWorkspace({
  initialMosques,
}: SuperAdminApprovalsWorkspaceProps) {
  const mosquesApi = useMosquesApi();
  const router = useRouter();
  const [mosques, setMosques] = useState<AdminMosqueSummaryDTO[]>(() => [...initialMosques]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("ALL");
  const [selectedId, setSelectedId] = useState<string>(initialMosques[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDecision, setPendingDecision] = useState<ApprovalDecision | null>(null);

  const kpis = useMemo(() => {
    const total = mosques.length;
    const waiting = mosques.filter((m) => PENDING_STATUSES.has(m.verificationStatus)).length;
    const verified = mosques.filter((m) => m.verificationStatus === "TERVERIFIKASI").length;
    const revision = mosques.filter((m) => m.verificationStatus === "PERLU_REVISI").length;
    return { total, waiting, verified, revision };
  }, [mosques]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mosques.filter((m) => {
      if (statusFilter === "MENUNGGU_PERSETUJUAN" && !PENDING_STATUSES.has(m.verificationStatus)) {
        return false;
      }
      if (
        statusFilter !== "ALL" &&
        statusFilter !== "MENUNGGU_PERSETUJUAN" &&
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

  const handleOpenModal = (decision: ApprovalDecision) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    if (!selected) return;
    if ((decision === "PERLU_REVISI" || decision === "DITOLAK") && notes.trim().length < 5) {
      setErrorMessage(
        "Catatan wajib diisi minimal 5 karakter untuk keputusan revisi atau penolakan.",
      );
      return;
    }
    setPendingDecision(decision);
  };

  const handleConfirm = async () => {
    if (!selected || !pendingDecision) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await mosquesApi.superAdminApprove(
        selected.id,
        pendingDecision,
        notes.trim() || "Disetujui oleh Super Admin berdasarkan rekomendasi Admin LTMNU.",
      );
      if (!result.ok) {
        setErrorMessage(result.message ?? "Gagal menyimpan keputusan verifikasi.");
        setPendingDecision(null);
        return;
      }

      setMosques((prev) =>
        prev.map((m) => (m.id === selected.id ? { ...m, verificationStatus: pendingDecision } : m)),
      );
      setSuccessMessage(
        pendingDecision === "TERVERIFIKASI"
          ? `${selected.name} resmi berstatus TERVERIFIKASI.`
          : pendingDecision === "PERLU_REVISI"
            ? `${selected.name} dikembalikan untuk revisi.`
            : `${selected.name} ditolak.`,
      );
      setNotes("");
      setPendingDecision(null);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  const completionPct = selected ? Math.min(100, Math.max(0, selected.completionPercentage)) : 0;
  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - completionPct / 100);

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
              Menunggu Persetujuan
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
        {/* Left: Daftar Pengajuan Verifikasi */}
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="text-base font-bold text-[#172b24]">Daftar Pengajuan Verifikasi</h2>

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
              aria-label="Filter status verifikasi"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilterValue)}
              className="min-h-10 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-medium text-[#172b24] focus:border-[#16734f] focus:outline-none"
            >
              <option value="ALL">Semua Status</option>
              <option value="MENUNGGU_PERSETUJUAN">Menunggu Persetujuan</option>
              <option value="DIREKOMENDASIKAN">Siap Disahkan</option>
              <option value="TERVERIFIKASI">Terverifikasi</option>
              <option value="PERLU_REVISI">Perlu Perbaikan</option>
              <option value="DITOLAK">Ditolak</option>
            </select>
          </div>

          <div className="mt-4 max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e2e8f0] p-6 text-center text-sm text-[#64748b]">
                Tidak ada pengajuan masjid yang sesuai filter.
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
                      Kec. {mosque.districtName} · {formatDateShort(mosque.updatedAt)}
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
        </section>

        {/* Right: Detail Pengajuan Verifikasi */}
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#172b24]">Detail Pengajuan Verifikasi</h2>
            {selected ? (
              <Link
                href={`/dashboard/mosques/${selected.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#064d36] transition-colors hover:bg-[#eaf5ef]"
              >
                <span>Lihat Profil Lengkap</span>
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
                    getStatusPill(selected.verificationStatus).className
                  }`}
                >
                  {getStatusPill(selected.verificationStatus).label}
                </span>
              </div>

              {/* Ringkasan Data Pendaftaran */}
              <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                <h4 className="text-sm font-bold text-[#172b24]">Ringkasan Data Pendaftaran</h4>
                <dl className="mt-2.5 space-y-1.5 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    <dt className="text-[#64748b]">Nama Masjid:</dt>
                    <dd className="font-semibold text-[#172b24]">{selected.name}</dd>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <dt className="text-[#64748b]">Jenis:</dt>
                    <dd className="font-semibold text-[#172b24]">
                      {getWorshipPlaceLabel(selected.type)}
                    </dd>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <dt className="text-[#64748b]">Tahun Berdiri:</dt>
                    <dd className="font-semibold text-[#172b24]">
                      {selected.foundedYear ?? "Belum diisi"}
                    </dd>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <dt className="text-[#64748b]">Status Kepemilikan:</dt>
                    <dd className="font-semibold text-[#172b24]">
                      {selected.landStatus?.trim() ? selected.landStatus : "Belum diisi"}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Kelengkapan Data Wajib */}
              <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#172b24]">Kelengkapan Data Wajib</h4>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#475569] ring-1 ring-[#e2e8f0]">
                    Versi Data v{selected.version}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0">
                    <svg className="h-16 w-16 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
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
                  <div>
                    <p className="text-sm font-semibold text-[#172b24]">
                      {completionPct >= 100
                        ? "Semua data wajib telah diisi"
                        : "Kelengkapan profil wajib masjid"}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748b]">
                      Terisi {completionPct}% dari seluruh komponen data profil masjid.
                    </p>
                  </div>
                </div>
              </div>

              {/* Keputusan Persetujuan */}
              <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
                <h4 className="text-sm font-bold text-[#172b24]">Keputusan Persetujuan</h4>
                <p className="mt-0.5 text-xs text-[#64748b]">
                  Persetujuan akhir diberikan setelah hasil pemeriksaan Admin LTMNU dan kelengkapan
                  data ditinjau.
                </p>

                {selected.verificationStatus === "DIREKOMENDASIKAN" ? (
                  <div className="mt-3 space-y-3">
                    <textarea
                      aria-label="Catatan keputusan Super Admin"
                      rows={2}
                      placeholder="Catatan pengesahan (opsional untuk persetujuan, wajib minimal 5 karakter untuk revisi/penolakan)..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 text-xs text-[#172b24] placeholder:text-[#94a3b8] focus:border-[#16734f] focus:bg-white focus:outline-none"
                    />
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={() => handleOpenModal("TERVERIFIKASI")}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#16734f] px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#064d36]"
                      >
                        <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        <span>Setujui &amp; Verifikasi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenModal("PERLU_REVISI")}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-xs font-semibold text-[#b45309] transition-colors hover:bg-[#fef3c7]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Kembalikan untuk Perbaikan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenModal("DITOLAK")}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs font-semibold text-[#dc2626] transition-colors hover:bg-[#fee2e2]"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>Tolak Pengajuan</span>
                      </button>
                    </div>
                  </div>
                ) : selected.verificationStatus === "TERVERIFIKASI" ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bbf7d0] bg-[#eaf5ef] p-3.5 text-xs text-[#064d36]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="font-semibold">
                        Masjid ini sudah disahkan TERVERIFIKASI dan siap diproses di menu
                        Persetujuan Publikasi.
                      </span>
                    </div>
                    <Link
                      href="/dashboard/publications"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#16734f] px-3 py-1.5 font-semibold text-white hover:bg-[#064d36]"
                    >
                      <span>Buka Publikasi</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-[#0b8c87]/30 bg-[#f0fdfa] p-3.5 text-xs text-[#115e59]">
                    <div className="flex items-start gap-2.5">
                      <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <div className="space-y-1.5">
                        <p className="font-semibold">
                          Menunggu Tahap Pemeriksaan Admin LTMNU (Status:{" "}
                          {getStatusPill(selected.verificationStatus).label})
                        </p>
                        <p className="leading-relaxed">
                          Sesuai pemisahan tugas (Segregation of Duties), pengajuan perlu
                          direkomendasikan terlebih dahulu oleh Admin LTMNU sebelum dapat disahkan
                          secara final oleh Super Admin.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-[#64748b]">
              <CheckCircle2 className="mb-2 h-7 w-7 text-[#16734f]" strokeWidth={1.75} />
              <p>Pilih masjid di sebelah kiri untuk meninjau pengajuan verifikasi.</p>
            </div>
          )}
        </section>
      </div>

      <ModalDialog
        isOpen={pendingDecision !== null}
        title={
          pendingDecision === "TERVERIFIKASI"
            ? "Konfirmasi Pengesahan Verifikasi"
            : pendingDecision === "PERLU_REVISI"
              ? "Konfirmasi Permintaan Revisi"
              : "Konfirmasi Penolakan Verifikasi"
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
              variant={pendingDecision === "TERVERIFIKASI" ? "primary" : "danger"}
              isLoading={isSubmitting}
              onClick={() => void handleConfirm()}
            >
              Ya, Simpan Keputusan
            </Button>
          </div>
        }
      >
        <p className="text-sm text-[#172b24]">
          {pendingDecision === "TERVERIFIKASI"
            ? `Anda akan mengesahkan ${selected?.name ?? ""} sebagai masjid TERVERIFIKASI sehingga siap diajukan untuk publikasi.`
            : pendingDecision === "PERLU_REVISI"
              ? `Anda akan mengembalikan ${selected?.name ?? ""} kepada pengurus untuk revisi.`
              : `Anda akan menolak pengajuan verifikasi ${selected?.name ?? ""}.`}
        </p>
      </ModalDialog>
    </div>
  );
}
