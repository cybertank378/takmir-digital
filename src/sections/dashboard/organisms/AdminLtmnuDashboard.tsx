"use client";

import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  Clock,
  FileText,
  LayoutGrid,
  MapPin,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Cell, Pie, PieChart, Tooltip } from "recharts";
import { AccountStatus, VerificationStatus } from "@/libs/enums";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";

interface AdminLtmnuDashboardProps {
  readonly stats: AdminDashboardStatsDTO;
  readonly heading?: string;
}

const DONUT_COLORS = {
  verified: "#168a4c",
  pending: "#e5a01d",
  revision: "#e15241",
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
        label: "Menunggu Verifikasi",
        className: "bg-[#fef3c7] text-[#b45309] border border-[#fde68a]",
      };
    case AccountStatus.MENUNGGU_VERIFIKASI_EMAIL:
      return {
        label: "Menunggu Email",
        className: "bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]",
      };
    case AccountStatus.DITOLAK:
      return {
        label: "Perlu Perbaikan",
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

export function AdminLtmnuDashboard({
  stats,
  heading = "Dashboard Administrator",
}: AdminLtmnuDashboardProps) {
  const total = stats.metrics.totalMosques;
  const verifiedCount = stats.metrics.verifiedCount;
  const pendingCount = stats.metrics.pendingApprovalCount;
  const revisionCount = useMemo(() => {
    const match = stats.statusBreakdown.find(
      (item) => item.status === VerificationStatus.PERLU_REVISI,
    );
    return match?.count ?? 0;
  }, [stats.statusBreakdown]);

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
      label: "Menunggu Verifikasi",
      count: pendingCount,
      pct: pct(pendingCount),
      color: DONUT_COLORS.pending,
    },
    {
      key: "revision",
      label: "Perlu Perbaikan",
      count: revisionCount,
      pct: pct(revisionCount),
      color: DONUT_COLORS.revision,
    },
  ] as const;

  const pieData =
    total > 0
      ? legendItems.filter((item) => item.count > 0)
      : [{ key: "empty", label: "Belum Ada Data", count: 1, pct: 0, color: DONUT_COLORS.empty }];

  const districtBars = useMemo(() => {
    const sorted = [...stats.districtRecap].sort((a, b) => b.totalMosques - a.totalMosques);
    const nonZero = sorted.filter((item) => item.totalMosques > 0);
    return nonZero.length > 0 ? nonZero : sorted.slice(0, 5);
  }, [stats.districtRecap]);

  const maxDistrictTotal = Math.max(1, ...districtBars.map((d) => d.totalMosques));

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2.5">
          <LayoutGrid className="h-5 w-5 text-[#64748b]" strokeWidth={1.75} aria-hidden="true" />
          <h1 className="font-display text-xl font-bold tracking-tight text-[#172b24] sm:text-2xl">
            {heading}
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#64748b] sm:text-sm">
          Pusat monitoring pendataan dan verifikasi masjid TakmirDigital LTMNU Kota Tangerang.
        </p>
      </div>

      {/* Row 1: 4 Horizontal KPI Cards */}
      <section
        aria-label="Ringkasan Metrik Admin LTMNU"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
            <Building2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Total Pendaftaran Masjid
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#064d36]">{total}</p>
            <p className="text-xs text-[#64748b]">Seluruh pengajuan</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb]">
            <Clock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Menunggu Verifikasi
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#064d36]">{pendingCount}</p>
            <p className="text-xs text-[#64748b]">Perlu ditinjau</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#16a34a]">
            <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Terverifikasi
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#064d36]">{verifiedCount}</p>
            <p className="text-xs text-[#64748b]">Data disetujui</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
            <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
              Perlu Perbaikan
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#064d36]">{revisionCount}</p>
            <p className="text-xs text-[#64748b]">Dikembalikan ke pengurus</p>
          </div>
        </div>
      </section>

      {/* Row 2: Status Pendataan Masjid (Donut) + Sebaran Masjid per Kecamatan */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-base font-bold text-[#172b24]">Status Pendataan Masjid</h2>
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row">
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
          <div className="mb-4 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-base font-bold text-[#172b24]">Sebaran Masjid per Kecamatan</h2>
          </div>

          <div className="space-y-3">
            {districtBars.map((d) => {
              const widthPct = Math.round((d.totalMosques / maxDistrictTotal) * 100);
              return (
                <div key={d.districtCode} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <span className="col-span-4 truncate font-medium text-[#475569]">
                    {d.districtName}
                  </span>
                  <div className="col-span-7 h-2.5 overflow-hidden rounded-full bg-[#e2e8f0]">
                    <div
                      className="h-full rounded-full bg-[#168a4c] transition-all"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <span className="tabular-nums col-span-1 text-right font-semibold text-[#172b24]">
                    {d.totalMosques}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Row 3: Pendaftaran Terbaru (Left) + Aksi Cepat (Right) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-7">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
              <h2 className="text-base font-bold text-[#172b24]">Pendaftaran Terbaru</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold text-[#64748b]">
                    <th className="px-3 py-2.5">Nama Masjid</th>
                    <th className="px-3 py-2.5">Kecamatan</th>
                    <th className="px-3 py-2.5">Tanggal Daftar</th>
                    <th className="px-3 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f5f9]">
                  {stats.latestRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-xs text-[#64748b]">
                        Belum ada pendaftaran terbaru.
                      </td>
                    </tr>
                  ) : (
                    stats.latestRegistrations.map((reg) => {
                      const badge = getStatusBadge(reg.status);
                      return (
                        <tr key={reg.userId} className="hover:bg-[#f8fafc]">
                          <td className="px-3 py-3 font-medium text-[#172b24]">
                            {reg.mosqueName ?? reg.name}
                          </td>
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
          </div>

          <div className="mt-4">
            <Link
              href="/dashboard/verifications"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#eaf5ef] px-3.5 py-2 text-xs font-semibold text-[#064d36] transition-colors hover:bg-[#d7ece1]"
            >
              <span>Lihat Semua Pendaftaran</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-base font-bold text-[#172b24]">Aksi Cepat</h2>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/dashboard/verifications"
              className="flex items-center justify-between gap-3 rounded-xl bg-[#eaf5ef] px-4 py-3.5 transition-colors hover:bg-[#d7ece1]"
            >
              <div>
                <p className="text-sm font-bold text-[#064d36]">Verifikasi Pendaftaran</p>
                <p className="mt-0.5 text-xs text-[#475569]">
                  {pendingCount} masjid menunggu verifikasi
                </p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-[#064d36]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/dashboard/reports"
              className="flex items-center justify-between gap-3 rounded-xl bg-[#eaf5ef] px-4 py-3.5 transition-colors hover:bg-[#d7ece1]"
            >
              <div>
                <p className="text-sm font-bold text-[#064d36]">Laporan dan Statistik</p>
                <p className="mt-0.5 text-xs text-[#475569]">Lihat rekap dan unduh laporan</p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-[#064d36]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
