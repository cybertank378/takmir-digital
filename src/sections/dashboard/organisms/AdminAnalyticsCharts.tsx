"use client";

import { ArrowUpRight, BarChart3, PieChart as PieChartIcon, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { APP_ROUTES } from "@/libs/Constants";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import { Button } from "@/shared-ui/components/Button";
import { PengurusIcon } from "@/shared-ui/components/Icons";

interface AdminAnalyticsChartsProps {
  readonly stats: AdminDashboardStatsDTO;
  readonly detailHref?: string;
}

const STATUS_META: Readonly<Record<string, { readonly label: string; readonly color: string }>> = {
  TERVERIFIKASI: { label: "Terverifikasi", color: "#16734f" },
  DIREKOMENDASIKAN: { label: "Direkomendasikan", color: "#0b8c87" },
  DIAJUKAN: { label: "Diajukan", color: "#0284c7" },
  DALAM_PEMERIKSAAN: { label: "Dalam Pemeriksaan", color: "#6366f1" },
  PERLU_REVISI: { label: "Perlu Revisi", color: "#d97706" },
  DRAFT: { label: "Draf", color: "#94a3b8" },
  BELUM_MENGISI: { label: "Belum Mengisi", color: "#cbd5e1" },
  DITOLAK: { label: "Ditolak", color: "#e11d48" },
  NONAKTIF: { label: "Nonaktif", color: "#64748b" },
};

function getStatusMeta(status: string): { readonly label: string; readonly color: string } {
  return STATUS_META[status] ?? { label: status, color: "#94a3b8" };
}

export function AdminAnalyticsCharts({
  stats,
  detailHref = APP_ROUTES.DASHBOARD_VERIFICATIONS,
}: AdminAnalyticsChartsProps) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  const handleNavigateDetail = () => {
    router.push(detailHref);
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const districtChartData = stats.districtRecap.map((row) => ({
    name: row.districtName,
    Terverifikasi: row.verifiedCount,
    "Dalam Proses": row.pendingCount,
    "Belum Selesai": Math.max(0, row.totalMosques - row.verifiedCount - row.pendingCount),
  }));

  const hasDistrictActivity = stats.districtRecap.some((row) => row.totalMosques > 0);

  const pieData = stats.statusBreakdown
    .filter((item) => item.count > 0)
    .map((item) => {
      const meta = getStatusMeta(item.status);
      return {
        status: item.status,
        name: meta.label,
        value: item.count,
        color: meta.color,
      };
    });

  const verificationRate =
    stats.metrics.totalMosques > 0
      ? Math.round((stats.metrics.verifiedCount / stats.metrics.totalMosques) * 100)
      : 0;

  const topDistrictsData = [...stats.districtRecap]
    .sort((a, b) => b.totalMosques - a.totalMosques)
    .slice(0, 6)
    .map((row) => ({
      name: row.districtName,
      Total: row.totalMosques,
      Terverifikasi: row.verifiedCount,
    }));

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1: Stacked Bar (8 cols) + Donut Chart (4 cols) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-[#172b24]">
                <BarChart3 className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />
                <span>Sebaran &amp; Status Verifikasi per Kecamatan (13 Kecamatan)</span>
              </h2>
              <p className="mt-0.5 text-xs text-[#64748b]">
                Perbandingan masjid terverifikasi, dalam proses, dan belum selesai per wilayah.
              </p>
            </div>
            <span className="rounded-full bg-[#eaf5ef] px-3 py-1 text-xs font-bold text-[#16734f]">
              {stats.districtRecap.length} Kecamatan
            </span>
          </div>

          {!hasDistrictActivity ? (
            <div className="mb-3 rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-2.5 text-xs text-[#64748b]">
              Belum ada data masjid terdaftar di kecamatan. Grafik akan terisi otomatis saat masjid
              mulai mendaftar.
            </div>
          ) : null}

          <div className="h-[330px] w-full min-w-0">
            {isMounted ? (
              <ResponsiveContainer width="100%" height={330} minWidth={0} minHeight={330}>
                <BarChart
                  data={districtChartData}
                  margin={{ top: 10, right: 12, left: -12, bottom: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    angle={-25}
                    textAnchor="end"
                    height={64}
                    interval={0}
                    tick={{ fontSize: 11, fill: "#475569" }}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="Terverifikasi" stackId="a" fill="#16734f" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Dalam Proses" stackId="a" fill="#0b8c87" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Belum Selesai" stackId="a" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Donut Chart */}
        <div className="flex flex-col rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm xl:col-span-4">
          <div className="mb-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#172b24]">
              <PieChartIcon className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />
              <span>Komposisi Status Pendataan</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#64748b]">
              Proporsi seluruh status verifikasi masjid saat ini.
            </p>
          </div>

          <div className="relative h-[240px] w-full min-w-0">
            {pieData.length === 0 ? (
              <div className="grid h-full place-items-center text-center text-xs text-[#64748b]">
                Belum ada komposisi status pendataan.
              </div>
            ) : (
              <>
                {isMounted ? (
                  <ResponsiveContainer width="100%" height={240} minWidth={0} minHeight={240}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={92}
                        paddingAngle={3}
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.status} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: "12px",
                          borderColor: "#e2e8f0",
                          fontSize: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : null}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular-nums text-2xl font-bold text-[#172b24]">
                    {verificationRate}%
                  </span>
                  <span className="text-[11px] font-medium text-[#64748b]">Terverifikasi</span>
                </div>
              </>
            )}
          </div>

          {pieData.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#e2e8f0] pt-3">
              {pieData.map((entry) => (
                <div key={entry.status} className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-1.5 text-[#475569]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="truncate">{entry.name}</span>
                  </span>
                  <span className="tabular-nums shrink-0 font-bold text-[#172b24]">
                    {entry.value}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Row 2: Horizontal Bar Chart (7 cols) + Compact Visual Feed (5 cols) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm xl:col-span-7">
          <div className="mb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#172b24]">
              <TrendingUp className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />
              <span>Kecamatan Teraktif (Total vs Terverifikasi)</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#64748b]">
              6 kecamatan dengan jumlah pendaftar masjid terbanyak.
            </p>
          </div>

          <div className="h-[270px] w-full min-w-0">
            {isMounted ? (
              <ResponsiveContainer width="100%" height={270} minWidth={0} minHeight={270}>
                <BarChart
                  data={topDistrictsData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fontSize: 11, fill: "#334155" }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="Total" fill="#94a3b8" radius={[0, 6, 6, 0]} barSize={12} />
                  <Bar dataKey="Terverifikasi" fill="#16734f" radius={[0, 6, 6, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Compact Visual Feed */}
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-[#172b24]">
                <PengurusIcon className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />
                <span>Pendaftaran Terbaru</span>
              </h2>
              <p className="mt-0.5 text-xs text-[#64748b]">5 akun pengurus masjid terakhir.</p>
            </div>
            <Button
              type="button"
              variant="outline"
              color="primary"
              size="sm"
              rightIcon={ArrowUpRight}
              onClick={handleNavigateDetail}
              className="min-h-11 rounded-xl border-[#e2e8f0] text-xs font-semibold text-[#16734f] hover:bg-[#eaf5ef]"
            >
              Lihat Semua
            </Button>
          </div>

          {stats.latestRegistrations.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#64748b]">
              Belum ada pendaftaran pengurus baru.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {stats.latestRegistrations.slice(0, 5).map((reg) => {
                const title = reg.mosqueName ?? reg.name;
                const initial = title.trim().charAt(0).toUpperCase() || "M";
                const meta = getStatusMeta(reg.status);
                return (
                  <div
                    key={reg.userId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e2e8f0] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eaf5ef] text-xs font-bold text-[#16734f]">
                        {initial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#172b24]">{title}</p>
                        <p suppressHydrationWarning className="truncate text-xs text-[#64748b]">
                          {reg.districtName ?? "Kota Tangerang"} ·{" "}
                          {new Date(reg.createdAt).toLocaleDateString("id-ID", {
                            timeZone: "Asia/Jakarta",
                          })}
                        </p>
                      </div>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold text-white"
                      style={{ backgroundColor: meta.color }}
                    >
                      {meta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
