"use client";

import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  ClipboardList,
  FileText,
  Info,
  MapPin,
  PenLine,
  PieChart as PieChartIcon,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, Tooltip } from "recharts";
import { AccountStatus, UserRole } from "@/libs/enums";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import { useDashboardApi } from "@/modules/dashboard/presentation/hooks/useDashboardApi";

interface SuperAdminDashboardProps {
  readonly stats: AdminDashboardStatsDTO;
}

const DONUT_COLORS = {
  verified: "#168a4c",
  pending: "#e5a01d",
  notFilled: "#e15241",
  empty: "#e2e8f0",
} as const;

function formatRegistrationDate(raw: Date | string): string {
  const date = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getStatusBadge(status: string): { readonly label: string; readonly className: string } {
  switch (status) {
    case AccountStatus.AKTIF:
      return {
        label: "Aktif",
        className: "bg-[#ecfdf5] text-[#15803d] border border-[#bbf7d0]",
      };
    case AccountStatus.MENUNGGU_PERSETUJUAN:
      return {
        label: "Menunggu Persetujuan",
        className: "bg-[#fef3c7] text-[#b45309] border border-[#fde68a]",
      };
    case AccountStatus.MENUNGGU_VERIFIKASI_EMAIL:
      return {
        label: "Menunggu Verifikasi Email",
        className: "bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]",
      };
    case AccountStatus.DITOLAK:
      return {
        label: "Ditolak",
        className: "bg-[#fef2f2] text-[#b91c1c] border border-[#fecaca]",
      };
    case AccountStatus.NONAKTIF:
      return {
        label: "Nonaktif",
        className: "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]",
      };
    default:
      return {
        label: status,
        className: "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]",
      };
  }
}

export function SuperAdminDashboard({ stats }: SuperAdminDashboardProps) {
  const { loading, getAdminStats } = useDashboardApi();
  const [data, setData] = useState<AdminDashboardStatsDTO>(stats);

  const handleRefresh = async () => {
    const result = await getAdminStats();
    if (result.ok) {
      setData(result.data);
    }
  };

  const sortedDistricts = useMemo(
    () => [...data.districtRecap].sort((a, b) => b.totalMosques - a.totalMosques),
    [data.districtRecap],
  );

  const total = data.metrics.totalMosques;
  const verifiedCount = data.metrics.verifiedCount;
  const pendingCount = data.metrics.pendingApprovalCount;
  const notFilledCount = data.metrics.notFilledCount;

  const pct = (value: number) => (total > 0 ? Math.round((value / total) * 100) : 0);

  const legendItems = [
    {
      key: "verified",
      label: "Terverifikasi",
      count: verifiedCount,
      pct: pct(verifiedCount),
      color: DONUT_COLORS.verified,
    },
    {
      key: "pending",
      label: "Menunggu Persetujuan",
      count: pendingCount,
      pct: pct(pendingCount),
      color: DONUT_COLORS.pending,
    },
    {
      key: "notFilled",
      label: "Belum Mengisi",
      count: notFilledCount,
      pct: pct(notFilledCount),
      color: DONUT_COLORS.notFilled,
    },
  ] as const;

  const pieData =
    total > 0
      ? legendItems.filter((item) => item.count > 0)
      : [{ key: "empty", label: "Belum Ada Data", count: 1, pct: 0, color: DONUT_COLORS.empty }];

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
          <BarChart3 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-[#172b24] sm:text-2xl">
            Dashboard Administrator
          </h1>
          <p className="mt-0.5 text-xs text-[#64748b] sm:text-sm">
            Selamat datang di Sistem Informasi Takmir Masjid Digital LTMNU Kota Tangerang.
          </p>
        </div>
      </div>

      {/* Row 1: 4 Horizontal KPI Cards */}
      <section
        aria-label="Ringkasan Metrik Utama"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
            <Building2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Total Masjid Terdaftar
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#064d36]">
              {data.metrics.totalMosques}
            </p>
            <p className="text-xs text-[#64748b]">Seluruh data masjid</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb]">
            <ClipboardList className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Menunggu Persetujuan
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#064d36]">
              {data.metrics.pendingApprovalCount}
            </p>
            <p className="text-xs text-[#64748b]">Pendaftaran akun</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#16a34a]">
            <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Masjid Terverifikasi
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#064d36]">
              {data.metrics.verifiedCount}
            </p>
            <p className="text-xs text-[#64748b]">Status verifikasi</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
            <PenLine className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Belum Mengisi
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#064d36]">
              {data.metrics.notFilledCount}
            </p>
            <p className="text-xs text-[#64748b]">Status pendataan</p>
          </div>
        </div>
      </section>

      {/* Row 2: Rekapitulasi Kecamatan (Left) + Donut & Informasi Sistem (Right) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Card: Rekapitulasi Masjid per Kecamatan */}
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-base font-bold text-[#172b24]">
              Rekapitulasi Masjid per Kecamatan
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold text-[#64748b]">
                  <th className="w-14 px-3 py-2.5">No.</th>
                  <th className="px-3 py-2.5">Kecamatan</th>
                  <th className="px-3 py-2.5 text-right">Jumlah Masjid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {sortedDistricts.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3 py-6 text-center text-xs text-[#64748b]">
                      Belum ada data rekapitulasi kecamatan.
                    </td>
                  </tr>
                ) : (
                  sortedDistricts.map((row, index) => (
                    <tr key={row.districtCode} className="hover:bg-[#f8fafc]">
                      <td className="tabular-nums px-3 py-2.5 text-xs text-[#64748b]">
                        {index + 1}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-[#172b24]">{row.districtName}</td>
                      <td className="tabular-nums px-3 py-2.5 text-right font-semibold text-[#172b24]">
                        {row.totalMosques}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Statistik Status Pendataan + Informasi Sistem */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <PieChartIcon
                className="h-4 w-4 text-[#16734f]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h2 className="text-base font-bold text-[#172b24]">Statistik Status Pendataan</h2>
            </div>

            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div className="relative h-40 w-40 shrink-0">
                <PieChart width={160} height={160}>
                  <Pie
                    data={pieData}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={72}
                    strokeWidth={0}
                    isAnimationActive={false}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  {total > 0 ? <Tooltip /> : null}
                </PieChart>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular-nums text-xl font-bold text-[#172b24]">{total}</span>
                  <span className="text-[11px] font-medium text-[#64748b]">Masjid</span>
                </div>
              </div>

              <ul className="flex w-full flex-col gap-2.5 text-xs">
                {legendItems.map((item) => (
                  <li key={item.key} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[#475569]">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="tabular-nums font-bold text-[#172b24]">
                      {item.count} ({item.pct}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <Info className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
              <h2 className="text-base font-bold text-[#172b24]">Informasi Sistem</h2>
            </div>

            <dl className="space-y-1.5 text-xs text-[#475569]">
              <div className="flex gap-1.5">
                <dt className="text-[#64748b]">Nama Aplikasi:</dt>
                <dd className="font-semibold text-[#172b24]">TakmirDigital</dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="text-[#64748b]">Operator Sistem:</dt>
                <dd className="font-semibold text-[#172b24]">LTMNU Kota Tangerang</dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="text-[#64748b]">Masa Khidmat:</dt>
                <dd className="font-semibold text-[#172b24]">2026-2031</dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="text-[#64748b]">Hak Akses:</dt>
                <dd className="font-mono font-semibold text-[#172b24]">{UserRole.SUPER_ADMIN}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={loading}
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#eaf5ef] px-3.5 py-2 text-xs font-semibold text-[#064d36] transition-colors hover:bg-[#d7ece1] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{loading ? "Memperbarui..." : "Perbarui Data"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Row 3: Pendaftaran Terbaru */}
      <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-base font-bold text-[#172b24]">Pendaftaran Terbaru</h2>
          </div>

          <Link
            href="/dashboard/verifications"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#eaf5ef] px-3.5 py-2 text-xs font-semibold text-[#064d36] transition-colors hover:bg-[#d7ece1]"
          >
            <span>Lihat Semua Pendaftaran</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold text-[#64748b]">
                <th className="w-12 px-3 py-2.5">No.</th>
                <th className="px-3 py-2.5">Nama Pengurus</th>
                <th className="px-3 py-2.5">Nama Masjid</th>
                <th className="px-3 py-2.5">Kecamatan</th>
                <th className="px-3 py-2.5">Tanggal Daftar</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {data.latestRegistrations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-xs text-[#64748b]">
                    Belum ada pendaftaran akun terbaru.
                  </td>
                </tr>
              ) : (
                data.latestRegistrations.map((reg, index) => {
                  const badge = getStatusBadge(reg.status);
                  return (
                    <tr key={reg.userId} className="hover:bg-[#f8fafc]">
                      <td className="tabular-nums px-3 py-3 text-xs text-[#64748b]">{index + 1}</td>
                      <td className="px-3 py-3 font-medium text-[#172b24]">{reg.name}</td>
                      <td className="px-3 py-3 text-[#475569]">{reg.mosqueName ?? "-"}</td>
                      <td className="px-3 py-3 text-[#475569]">{reg.districtName ?? "-"}</td>
                      <td className="tabular-nums px-3 py-3 text-xs text-[#64748b]">
                        {formatRegistrationDate(reg.createdAt)}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
