"use client";

import { CheckCircle2, Clock, Download, FileSpreadsheet, FileText, Printer, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";

const ReportsDistrictMap = dynamic(
  () =>
    import("@/sections/reports/organisms/ReportsDistrictMap").then((mod) => mod.ReportsDistrictMap),
  {
    ssr: false,
    loading: () => <div className="h-[260px] w-full animate-pulse rounded-xl bg-[#f1f5f9]" />,
  },
);

interface ReportsAnalyticsWorkspaceProps {
  readonly mosques: readonly AdminMosqueSummaryDTO[];
}

const PENDING_STATUSES = new Set<string>(["DIAJUKAN", "DALAM_PEMERIKSAAN", "DIREKOMENDASIKAN"]);

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  if (raw.includes(",") || raw.includes('"') || raw.includes("\n") || raw.includes("\r")) {
    return `"${raw.replaceAll('"', '""')}"`;
  }
  return raw;
}

function downloadCsv(
  filename: string,
  headers: readonly string[],
  rows: readonly (readonly (string | number | null | undefined)[])[],
): void {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  const blob = new Blob([`\uFEFF${lines.join("\r\n")}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ReportsAnalyticsWorkspace({ mosques }: ReportsAnalyticsWorkspaceProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const summary = useMemo(() => {
    const total = mosques.length;
    const verified = mosques.filter((m) => m.verificationStatus === "TERVERIFIKASI").length;
    const pending = mosques.filter((m) => PENDING_STATUSES.has(m.verificationStatus)).length;
    const revision = mosques.filter((m) => m.verificationStatus === "PERLU_REVISI").length;
    const draftOrEmpty = mosques.filter(
      (m) => m.verificationStatus === "DRAFT" || m.verificationStatus === "BELUM_MENGISI",
    ).length;
    const rejected = mosques.filter((m) => m.verificationStatus === "DITOLAK").length;
    const nuAffiliated = mosques.filter((m) => Boolean(m.keNuanIdentity?.trim())).length;
    const masjidCount = mosques.filter((m) => m.type === "MASJID").length;
    const mushollaCount = mosques.filter((m) => m.type === "MUSHOLLA").length;

    const pct = (count: number): number => (total > 0 ? Math.round((count / total) * 100) : 0);

    return {
      total,
      verified,
      pending,
      revision,
      draftOrEmpty,
      rejected,
      nuAffiliated,
      nuPct: pct(nuAffiliated),
      masjidCount,
      mushollaCount,
      verifiedPct: pct(verified),
      pendingPct: pct(pending),
      revisionPct: pct(revision),
    };
  }, [mosques]);

  const radarData = useMemo(
    () => [
      { status: "Terverifikasi", count: summary.verified },
      { status: "Menunggu", count: summary.pending },
      { status: "Perlu Perbaikan", count: summary.revision },
      { status: "Draf / Belum", count: summary.draftOrEmpty },
      { status: "Ditolak", count: summary.rejected },
    ],
    [summary],
  );

  const districtStats = useMemo(() => {
    const map = new Map<
      string,
      { total: number; verified: number; pending: number; revision: number }
    >();

    for (const m of mosques) {
      const current = map.get(m.districtName) ?? {
        total: 0,
        verified: 0,
        pending: 0,
        revision: 0,
      };
      current.total += 1;
      if (m.verificationStatus === "TERVERIFIKASI") current.verified += 1;
      else if (PENDING_STATUSES.has(m.verificationStatus)) current.pending += 1;
      else if (m.verificationStatus === "PERLU_REVISI") current.revision += 1;
      map.set(m.districtName, current);
    }

    return [...map.entries()]
      .map(([districtName, counts]) => ({ districtName, ...counts }))
      .sort((a, b) => b.total - a.total);
  }, [mosques]);

  const monthlyGrowth = useMemo(() => {
    const monthMap = new Map<string, { label: string; sortKey: string; count: number }>();

    for (const m of mosques) {
      const rawDate = m.createdAt ?? m.updatedAt;
      const date = rawDate instanceof Date ? rawDate : new Date(rawDate);
      if (Number.isNaN(date.getTime())) continue;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const sortKey = `${year}-${month}`;
      const label = new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
      }).format(date);

      const existing = monthMap.get(sortKey);
      if (existing) {
        existing.count += 1;
      } else {
        monthMap.set(sortKey, { label, sortKey, count: 1 });
      }
    }

    return [...monthMap.values()].sort((a, b) => a.sortKey.localeCompare(b.sortKey)).slice(-6);
  }, [mosques]);

  const maxMonthlyCount = Math.max(1, ...monthlyGrowth.map((m) => m.count));

  const statusRecapRows = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of mosques) {
      map.set(m.verificationStatus, (map.get(m.verificationStatus) ?? 0) + 1);
    }
    return [...map.entries()].map(([status, count]) => [
      status,
      count,
      summary.total > 0 ? `${Math.round((count / summary.total) * 100)}%` : "0%",
    ]);
  }, [mosques, summary.total]);

  const handleExportMosques = () => {
    downloadCsv(
      "laporan-data-masjid-ltmnu.csv",
      [
        "ID LTMNU",
        "Nama Masjid/Musholla",
        "Jenis",
        "Kecamatan",
        "Kelurahan",
        "Status Verifikasi",
        "Status Publikasi",
        "Kelengkapan (%)",
      ],
      mosques.map((m) => [
        m.ltmnuCode,
        m.name,
        m.type,
        m.districtName,
        m.subDistrictName,
        m.verificationStatus,
        m.publicationStatus,
        m.completionPercentage,
      ]),
    );
  };

  const handleExportByDistrict = () => {
    downloadCsv(
      "rekap-per-kecamatan-ltmnu.csv",
      ["Kecamatan", "Total Masjid", "Terverifikasi", "Menunggu Verifikasi", "Perlu Perbaikan"],
      districtStats.map((d) => [d.districtName, d.total, d.verified, d.pending, d.revision]),
    );
  };

  const handleExportByStatus = () => {
    downloadCsv(
      "rekap-status-pendaftaran-ltmnu.csv",
      ["Status Verifikasi", "Jumlah", "Persentase"],
      statusRecapRows,
    );
  };

  return (
    <div className="space-y-5">
      {/* Row 1: 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Total Masjid Terverifikasi
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">
              {summary.verified}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eef2ff] text-[#2563eb]">
            <FileText className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Total Pendaftaran Masjid
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{summary.total}</p>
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
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">
              {summary.pending}
            </p>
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
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">
              {summary.revision}
            </p>
          </div>
        </div>
      </section>

      {/* Row 2: Statistik Status Pendaftaran (Radar) + Sebaran Masjid per Kecamatan */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#172b24]">Statistik Status Pendaftaran</h2>
            <span className="tabular-nums rounded-full bg-[#eaf5ef] px-2.5 py-0.5 text-xs font-semibold text-[#16734f]">
              {summary.total} Masjid
            </span>
          </div>

          <div className="mt-3 h-[240px] w-full min-w-0">
            {isMounted ? (
              <ResponsiveContainer width="100%" height={240} minWidth={0} minHeight={240}>
                <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="status" tick={{ fontSize: 11, fill: "#475569" }} />
                  <PolarRadiusAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                  <Radar
                    name="Jumlah Masjid"
                    dataKey="count"
                    stroke="#16734f"
                    fill="#16734f"
                    fillOpacity={0.28}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      borderColor: "#e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : null}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#e2e8f0] pt-3 text-xs sm:grid-cols-3">
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[#f8fafc] px-2.5 py-1.5">
              <span className="flex items-center gap-1.5 text-[#475569]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#168a4c]" aria-hidden="true" />
                <span>Terverifikasi</span>
              </span>
              <span className="tabular-nums font-bold text-[#172b24]">
                {summary.verified} ({summary.verifiedPct}%)
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[#f8fafc] px-2.5 py-1.5">
              <span className="flex items-center gap-1.5 text-[#475569]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#e5a01d]" aria-hidden="true" />
                <span>Menunggu</span>
              </span>
              <span className="tabular-nums font-bold text-[#172b24]">
                {summary.pending} ({summary.pendingPct}%)
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[#f8fafc] px-2.5 py-1.5">
              <span className="flex items-center gap-1.5 text-[#475569]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#e15241]" aria-hidden="true" />
                <span>Perbaikan</span>
              </span>
              <span className="tabular-nums font-bold text-[#172b24]">
                {summary.revision} ({summary.revisionPct}%)
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#172b24]">Sebaran Masjid per Kecamatan</h2>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#064d36] text-[9px] font-bold text-white">
                  M
                </span>
                <span>Masjid</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#0b8c87] text-[9px] font-bold text-white">
                  S
                </span>
                <span>Musholla</span>
              </span>
            </div>
          </div>

          <ReportsDistrictMap mosques={mosques} />

          {districtStats.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {districtStats.map((row) => (
                <span
                  key={row.districtName}
                  className="tabular-nums inline-flex items-center gap-1 rounded-full border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-0.5 text-[11px] font-medium text-[#334155]"
                >
                  <span>{row.districtName}</span>
                  <span className="font-bold text-[#16734f]">({row.total})</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Row 3: Statistik Lainnya + Pertumbuhan Pendaftaran */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
          <h2 className="text-base font-bold text-[#172b24]">Statistik Lainnya</h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 text-center">
              <p className="text-xs font-medium text-[#64748b]">Afiliasi NU</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-[#172b24]">
                {summary.nuAffiliated}{" "}
                <span className="text-xs font-normal text-[#64748b]">
                  Entitas ({summary.nuPct}%)
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 text-center">
              <p className="text-xs font-medium text-[#64748b]">Masjid</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-[#172b24]">
                {summary.masjidCount}{" "}
                <span className="text-xs font-normal text-[#64748b]">Unit</span>
              </p>
            </div>
            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 text-center">
              <p className="text-xs font-medium text-[#64748b]">Musholla</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-[#172b24]">
                {summary.mushollaCount}{" "}
                <span className="text-xs font-normal text-[#64748b]">Unit</span>
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
          <h2 className="text-base font-bold text-[#172b24]">Pertumbuhan Pendaftaran</h2>

          {monthlyGrowth.length === 0 ? (
            <p className="mt-4 text-xs text-[#64748b]">Belum ada riwayat pendaftaran bulanan.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {monthlyGrowth.map((item) => {
                const widthPct = Math.max(8, Math.round((item.count / maxMonthlyCount) * 100));
                return (
                  <div key={item.sortKey} className="grid grid-cols-12 items-center gap-3">
                    <span className="col-span-4 truncate text-xs font-medium text-[#334155]">
                      {item.label}
                    </span>
                    <div className="col-span-7 h-2.5 overflow-hidden rounded-full bg-[#e2e8f0]">
                      <div
                        className="h-full rounded-full bg-[#16734f]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="tabular-nums col-span-1 text-right text-xs font-bold text-[#172b24]">
                      {item.count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Row 4: Laporan Data Masjid (Export CSV / PDF) */}
      <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs print:hidden">
        <div>
          <h2 className="text-base font-bold text-[#172b24]">Laporan Data Masjid</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Unduh rekapitulasi data masjid sesuai kebutuhan dalam format CSV/Excel atau cetak PDF.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleExportMosques}
            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-4 text-center transition-colors hover:border-[#16734f] hover:bg-[#eaf5ef]"
          >
            <Download className="h-4 w-4 text-[#16734f]" aria-hidden="true" />
            <span className="text-xs font-bold text-[#172b24]">Laporan Data Masjid</span>
            <span className="text-[11px] text-[#64748b]">CSV / Excel</span>
          </button>

          <button
            type="button"
            onClick={handleExportByDistrict}
            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-4 text-center transition-colors hover:border-[#16734f] hover:bg-[#eaf5ef]"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#16734f]" aria-hidden="true" />
            <span className="text-xs font-bold text-[#172b24]">Rekap per Kecamatan</span>
            <span className="text-[11px] text-[#64748b]">CSV / Excel</span>
          </button>

          <button
            type="button"
            onClick={handleExportByStatus}
            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-4 text-center transition-colors hover:border-[#16734f] hover:bg-[#eaf5ef]"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#16734f]" aria-hidden="true" />
            <span className="text-xs font-bold text-[#172b24]">Rekap Status Pendaftaran</span>
            <span className="text-[11px] text-[#64748b]">CSV / Excel</span>
          </button>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-semibold text-[#172b24] transition-colors hover:bg-[#f4f7f5]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ekspor PDF</span>
          </button>
        </div>
      </section>
    </div>
  );
}
