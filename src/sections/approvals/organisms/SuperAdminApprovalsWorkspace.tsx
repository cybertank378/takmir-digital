"use client";

import {
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  PieChart,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DataCompletionStatus, VerificationStatus, WorshipPlaceType } from "@/libs/enums";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";
import SearchField from "@/shared-ui/components/SearchField";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";

interface SuperAdminApprovalsWorkspaceProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

type ApprovalDecision =
  | typeof VerificationStatus.TERVERIFIKASI
  | typeof VerificationStatus.PERLU_REVISI
  | typeof VerificationStatus.DITOLAK;

type StatusFilterValue =
  | "ALL"
  | "MENUNGGU_PERSETUJUAN"
  | typeof VerificationStatus.DIREKOMENDASIKAN
  | ApprovalDecision;

interface DistrictRecapItem {
  readonly districtName: string;
  readonly total: number;
  readonly verified: number;
  readonly waiting: number;
  readonly attention: number;
}

interface CompletionStatItem {
  readonly status: DataCompletionStatus;
  readonly label: string;
  readonly count: number;
  readonly percentage: number;
  readonly color: string;
}

const PENDING_STATUSES = new Set<VerificationStatus>([
  VerificationStatus.DIREKOMENDASIKAN,
  VerificationStatus.DALAM_PEMERIKSAAN,
  VerificationStatus.DIAJUKAN,
]);

const ATTENTION_STATUSES = new Set<VerificationStatus>([
  VerificationStatus.PERLU_REVISI,
  VerificationStatus.DITOLAK,
]);

function getStatusPill(status: VerificationStatus): {
  readonly label: string;
  readonly className: string;
} {
  switch (status) {
    case VerificationStatus.DIREKOMENDASIKAN:
      return {
        label: "Siap Disahkan",
        className: "bg-[#eaf5ef] text-[#064d36] border border-[#bbf7d0]",
      };
    case VerificationStatus.DALAM_PEMERIKSAAN:
    case VerificationStatus.DIAJUKAN:
      return {
        label: "Menunggu Persetujuan",
        className: "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]",
      };
    case VerificationStatus.TERVERIFIKASI:
      return {
        label: "Terverifikasi",
        className: "bg-[#eaf5ef] text-[#16734f] border border-[#bbf7d0]",
      };
    case VerificationStatus.PERLU_REVISI:
      return {
        label: "Perlu Perbaikan",
        className: "bg-[#fee2e2] text-[#b91c1c] border border-[#fecaca]",
      };
    case VerificationStatus.DITOLAK:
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

function getWorshipPlaceLabel(type: WorshipPlaceType): string {
  return type === WorshipPlaceType.MUSHOLLA ? "Musholla" : "Masjid";
}

function resolveCompletionStatus(percentage: number): DataCompletionStatus {
  if (percentage >= 100) return DataCompletionStatus.LENGKAP;
  if (percentage > 0) return DataCompletionStatus.DRAFT;
  return DataCompletionStatus.BELUM_MENGISI;
}

export function SuperAdminApprovalsWorkspace({
  initialMosques,
}: SuperAdminApprovalsWorkspaceProps) {
  const mosquesApi = useMosquesApi();
  const router = useRouter();
  const [mosques, setMosques] = useState<AdminMosqueSummaryDTO[]>(() => [...initialMosques]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("ALL");
  const [districtFilter, setDistrictFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>(initialMosques[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDecision, setPendingDecision] = useState<ApprovalDecision | null>(null);

  const handleNavigate = (path: string) => () => {
    router.push(path);
  };

  const kpis = useMemo(() => {
    const total = mosques.length;
    const waiting = mosques.filter((m) => PENDING_STATUSES.has(m.verificationStatus)).length;
    const verified = mosques.filter(
      (m) => m.verificationStatus === VerificationStatus.TERVERIFIKASI,
    ).length;
    const revision = mosques.filter(
      (m) => m.verificationStatus === VerificationStatus.PERLU_REVISI,
    ).length;
    return { total, waiting, verified, revision };
  }, [mosques]);

  const districtRecap = useMemo<readonly DistrictRecapItem[]>(() => {
    const grouped = new Map<
      string,
      { total: number; verified: number; waiting: number; attention: number }
    >();

    for (const mosque of mosques) {
      const key = mosque.districtName || "Tidak Diketahui";
      const current = grouped.get(key) ?? {
        total: 0,
        verified: 0,
        waiting: 0,
        attention: 0,
      };
      current.total += 1;
      if (mosque.verificationStatus === VerificationStatus.TERVERIFIKASI) {
        current.verified += 1;
      } else if (PENDING_STATUSES.has(mosque.verificationStatus)) {
        current.waiting += 1;
      } else if (ATTENTION_STATUSES.has(mosque.verificationStatus)) {
        current.attention += 1;
      }
      grouped.set(key, current);
    }

    return Array.from(grouped.entries())
      .map(([districtName, stats]) => ({
        districtName,
        ...stats,
      }))
      .sort((a, b) => b.total - a.total || a.districtName.localeCompare(b.districtName));
  }, [mosques]);

  const completionStats = useMemo<readonly CompletionStatItem[]>(() => {
    const total = mosques.length;
    let lengkap = 0;
    let draft = 0;
    let belumMengisi = 0;

    for (const mosque of mosques) {
      const status = resolveCompletionStatus(mosque.completionPercentage);
      if (status === DataCompletionStatus.LENGKAP) {
        lengkap += 1;
      } else if (status === DataCompletionStatus.DRAFT) {
        draft += 1;
      } else {
        belumMengisi += 1;
      }
    }

    const toPct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);

    return [
      {
        status: DataCompletionStatus.LENGKAP,
        label: "Data Lengkap (100%)",
        count: lengkap,
        percentage: toPct(lengkap),
        color: "#16734f",
      },
      {
        status: DataCompletionStatus.DRAFT,
        label: "Sedang Diisi (Draft)",
        count: draft,
        percentage: toPct(draft),
        color: "#f59e0b",
      },
      {
        status: DataCompletionStatus.BELUM_MENGISI,
        label: "Belum Mengisi (0%)",
        count: belumMengisi,
        percentage: toPct(belumMengisi),
        color: "#cbd5e1",
      },
    ];
  }, [mosques]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mosques.filter((m) => {
      if (districtFilter && m.districtName !== districtFilter) {
        return false;
      }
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
  }, [mosques, search, statusFilter, districtFilter]);

  const selected = useMemo(
    () => filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  const handleToggleDistrictFilter = (districtName: string) => {
    setDistrictFilter((prev) => (prev === districtName ? null : districtName));
  };

  const handleOpenModal = (decision: ApprovalDecision) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    if (!selected) return;
    if (
      (decision === VerificationStatus.PERLU_REVISI || decision === VerificationStatus.DITOLAK) &&
      notes.trim().length < 5
    ) {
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
        pendingDecision === VerificationStatus.TERVERIFIKASI
          ? `${selected.name} resmi berstatus TERVERIFIKASI.`
          : pendingDecision === VerificationStatus.PERLU_REVISI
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

  const donutRadius = 42;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutSegments = useMemo(() => {
    const total = mosques.length;
    let cumulativeOffset = 0;
    return completionStats.map((item) => {
      const fraction = total > 0 ? item.count / total : 0;
      const strokeLength = fraction * donutCircumference;
      const segment = {
        ...item,
        strokeDasharray: `${strokeLength} ${donutCircumference - strokeLength}`,
        strokeDashoffset: -cumulativeOffset,
      };
      cumulativeOffset += strokeLength;
      return segment;
    });
  }, [completionStats, donutCircumference, mosques.length]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
          <Check className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
            Persetujuan Verifikasi
          </h1>
          <p className="mt-0.5 text-sm text-[#64748b]">
            Tinjau hasil verifikasi dan berikan keputusan persetujuan pendaftaran masjid.
          </p>
        </div>
      </div>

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

      {/* Analytics Row: Horizontal Stacked Bar Chart + Donut Chart */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left (8 cols): Horizontal Stacked Bar Chart - Rekapitulasi Masjid per Kecamatan */}
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#16734f]" strokeWidth={2} aria-hidden="true" />
              <h2 className="text-base font-bold text-[#172b24]">
                Rekapitulasi Masjid per Kecamatan
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#64748b]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#16734f]" />
                Terverifikasi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#f59e0b]" />
                Menunggu
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#ef4444]" />
                Revisi/Ditolak
              </span>
            </div>
          </div>

          {districtRecap.length === 0 ? (
            <p className="mt-4 text-sm text-[#64748b]">Belum ada data kecamatan.</p>
          ) : (
            <div
              className="mt-4 w-full"
              style={{ height: Math.max(240, districtRecap.length * 36) }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[...districtRecap]}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                  onClick={(state) => {
                    if (typeof state?.activeLabel === "string") {
                      handleToggleDistrictFilter(state.activeLabel);
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="districtName"
                    width={120}
                    tick={{ fontSize: 11, fill: "#172b24", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="verified"
                    name="Terverifikasi"
                    stackId="a"
                    fill="#16734f"
                    barSize={18}
                    className="cursor-pointer"
                  />
                  <Bar
                    dataKey="waiting"
                    name="Menunggu"
                    stackId="a"
                    fill="#f59e0b"
                    barSize={18}
                    className="cursor-pointer"
                  />
                  <Bar
                    dataKey="attention"
                    name="Revisi/Ditolak"
                    stackId="a"
                    fill="#ef4444"
                    radius={[0, 4, 4, 0]}
                    barSize={18}
                    className="cursor-pointer"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Right (4 cols): Donut Chart - Statistik Status Pendataan */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-4">
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-[#16734f]" strokeWidth={2} aria-hidden="true" />
            <h2 className="text-base font-bold text-[#172b24]">Statistik Status Pendataan</h2>
          </div>

          <div className="my-4 flex items-center justify-center">
            <div className="relative h-36 w-36">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 110 110" aria-hidden="true">
                <circle
                  cx="55"
                  cy="55"
                  r={donutRadius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="14"
                />
                {mosques.length > 0
                  ? donutSegments.map((segment) => (
                    <circle
                      key={segment.status}
                      cx="55"
                      cy="55"
                      r={donutRadius}
                      fill="none"
                      stroke={segment.color}
                      strokeWidth="14"
                      strokeDasharray={segment.strokeDasharray}
                      strokeDashoffset={segment.strokeDashoffset}
                    />
                  ))
                  : null}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="tabular-nums text-2xl font-bold text-[#172b24]">
                  {mosques.length}
                </span>
                <span className="text-[11px] font-medium text-[#64748b]">Total Masjid</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#e2e8f0] pt-3">
            {completionStats.map((item) => (
              <div key={item.status} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-[#475569]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </span>
                <span className="tabular-nums font-semibold text-[#172b24]">
                  {item.count}{" "}
                  <span className="font-normal text-[#64748b]">({item.percentage}%)</span>
                </span>
              </div>
            ))}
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#172b24]">Daftar Pengajuan Verifikasi</h2>
            {districtFilter ? (
              <Button
                variant="label"
                color="primary"
                size="sm"
                rightIcon={X}
                onClick={() => setDistrictFilter(null)}
                className="text-[11px]"
              >
                Kec. {districtFilter}
              </Button>
            ) : null}
          </div>

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <SearchField
              placeholder="Cari nama masjid atau ID..."
              value={search}
              onChange={setSearch}
              size="sm"
              className="flex-1"
            />
            <SelectField
              aria-label="Filter status verifikasi"
              size="sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilterValue)}
              options={[
                { value: "ALL", label: "Semua Status" },
                { value: "MENUNGGU_PERSETUJUAN", label: "Menunggu Persetujuan" },
                { value: VerificationStatus.DIREKOMENDASIKAN, label: "Siap Disahkan" },
                { value: VerificationStatus.TERVERIFIKASI, label: "Terverifikasi" },
                { value: VerificationStatus.PERLU_REVISI, label: "Perlu Perbaikan" },
                { value: VerificationStatus.DITOLAK, label: "Ditolak" },
              ]}
            />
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
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors ${isActive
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
              <Button
                variant="outline"
                size="sm"
                onClick={handleNavigate(`/dashboard/mosques/${selected.id}`)}
                rightIcon={
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                }
                className="border-[#e2e8f0] bg-white font-semibold text-[#064d36] hover:bg-[#eaf5ef]"
              >
                Lihat Profil Lengkap
              </Button>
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
                  className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold ${getStatusPill(selected.verificationStatus).className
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

                {selected.verificationStatus === VerificationStatus.DIREKOMENDASIKAN ? (
                  <div className="mt-3 space-y-3">
                    <TextAreaField
                      aria-label="Catatan keputusan Super Admin"
                      rows={2}
                      size="sm"
                      placeholder="Catatan pengesahan (opsional untuk persetujuan, wajib minimal 5 karakter untuk revisi/penolakan)..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <Button
                        type="button"
                        variant="filled"
                        color="primary"
                        leftIcon={Check}
                        onClick={() => handleOpenModal(VerificationStatus.TERVERIFIKASI)}
                        fullWidth
                      >
                        Setujui & Verifikasi
                      </Button>
                      <Button
                        type="button"
                        variant="label"
                        color="warning"
                        leftIcon={RotateCcw}
                        onClick={() => handleOpenModal(VerificationStatus.PERLU_REVISI)}
                        fullWidth
                      >
                        Kembalikan untuk Perbaikan
                      </Button>
                      <Button
                        type="button"
                        variant="label"
                        color="error"
                        leftIcon={X}
                        onClick={() => handleOpenModal(VerificationStatus.DITOLAK)}
                        fullWidth
                      >
                        Tolak Pengajuan
                      </Button>
                    </div>
                  </div>
                ) : selected.verificationStatus === VerificationStatus.TERVERIFIKASI ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bbf7d0] bg-[#eaf5ef] p-3.5 text-xs text-[#064d36]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="font-semibold">
                        Masjid ini sudah disahkan TERVERIFIKASI dan siap diproses di menu
                        Persetujuan Publikasi.
                      </span>
                    </div>
                    <Button
                      variant="filled"
                      color="primary"
                      size="sm"
                      onClick={handleNavigate("/dashboard/publications")}
                      rightIcon={<ExternalLink className="h-3 w-3" aria-hidden="true" />}
                      className="bg-[#16734f] font-semibold hover:bg-[#064d36]"
                    >
                      Buka Publikasi
                    </Button>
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

      <Modal
        open={pendingDecision !== null}
        title={
          pendingDecision === VerificationStatus.TERVERIFIKASI
            ? "Konfirmasi Pengesahan Verifikasi"
            : pendingDecision === VerificationStatus.PERLU_REVISI
              ? "Konfirmasi Permintaan Revisi"
              : "Konfirmasi Penolakan Verifikasi"
        }
        onClose={() => {
          if (!isSubmitting) setPendingDecision(null);
        }}
        onSubmit={() => void handleConfirm()}
        submitText="Ya, Simpan Keputusan"
        submitColor={pendingDecision === VerificationStatus.TERVERIFIKASI ? "primary" : "error"}
        submitLoading={isSubmitting}
        cancelText="Batal"
      >
        <p className="text-sm text-[#172b24]">
          {pendingDecision === VerificationStatus.TERVERIFIKASI
            ? `Anda akan mengesahkan ${selected?.name ?? ""} sebagai masjid TERVERIFIKASI sehingga siap diajukan untuk publikasi.`
            : pendingDecision === VerificationStatus.PERLU_REVISI
              ? `Anda akan mengembalikan ${selected?.name ?? ""} kepada pengurus untuk revisi.`
              : `Anda akan menolak pengajuan verifikasi ${selected?.name ?? ""}.`}
        </p>
      </Modal>
    </div>
  );
}