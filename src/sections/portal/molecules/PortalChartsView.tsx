"use client";

import { BarChart3, Table2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
import type {
  PublicDistrictRecapDTO,
  PublicStatusDistributionDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import { PortalTableView } from "@/sections/portal/molecules/PortalTableView";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";

interface PortalChartsViewProps {
  readonly districtRecaps: readonly PublicDistrictRecapDTO[];
  readonly statusDistribution: readonly PublicStatusDistributionDTO[];
}

const STATUS_COLORS = [
  "#064d36",
  "#16734f",
  "#0b8c87",
  "#d97706",
  "#b91c1c",
  "#64748b",
] as const;

export function PortalChartsView({
  districtRecaps,
  statusDistribution,
}: PortalChartsViewProps) {
  const [districtViewMode, setDistrictViewMode] = useState<"chart" | "table">(
    "chart",
  );
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const barData = useMemo(
    () =>
      districtRecaps.map((d) => ({
        name: d.districtName,
        Masjid: d.totalMosques,
        Musholla: d.totalMushollas,
      })),
    [districtRecaps],
  );

  const totalStatusCount = useMemo(
    () => statusDistribution.reduce((sum, item) => sum + item.count, 0),
    [statusDistribution],
  );

  const pieData = useMemo(() => {
    if (totalStatusCount === 0) {
      return [{ name: "Belum ada entitas", value: 1, color: "#e2e8f0" }];
    }
    return statusDistribution.map((item, idx) => ({
      name: item.label,
      value: item.count,
      color: STATUS_COLORS[idx % STATUS_COLORS.length] ?? "#64748b",
    }));
  }, [statusDistribution, totalStatusCount]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <Card
          title="Sebaran Masjid & Musholla per Kecamatan"
          subtitle="Visualisasi 13 kecamatan Kota Tangerang (Masjid dan Musholla)"
          headerAction={
            <div className="inline-flex rounded-xl border border-[#e2e8f0] bg-[#f4f7f5] p-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={BarChart3}
                onClick={() => setDistrictViewMode("chart")}
                className={`min-h-11 rounded-lg px-3 py-1.5 text-xs ${districtViewMode === "chart"
                    ? "bg-white font-semibold text-[#064d36] shadow-xs hover:bg-white"
                    : "font-medium text-[#64748b] hover:bg-white/60 hover:text-[#172b24]"
                  }`}
              >
                Grafik
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={Table2}
                onClick={() => setDistrictViewMode("table")}
                className={`min-h-11 rounded-lg px-3 py-1.5 text-xs ${districtViewMode === "table"
                    ? "bg-white font-semibold text-[#064d36] shadow-xs hover:bg-white"
                    : "font-medium text-[#64748b] hover:bg-white/60 hover:text-[#172b24]"
                  }`}
              >
                Tabel
              </Button>
            </div>
          }
        >
          {districtViewMode === "chart" ? (
            <div className="w-full overflow-x-auto pb-1 md:overflow-x-visible md:pb-0">
              <div className="h-[340px] min-w-[560px] md:min-w-0">
                {isMounted ? (
                  <ResponsiveContainer
                    width="100%"
                    height={340}
                    minWidth={0}
                    minHeight={340}
                  >
                    <BarChart
                      data={barData}
                      margin={{ top: 10, right: 12, left: -12, bottom: 48 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        angle={-35}
                        textAnchor="end"
                        interval={0}
                        height={64}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "10px",
                          borderColor: "#e2e8f0",
                          fontSize: "12px",
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                      />
                      <Bar
                        dataKey="Masjid"
                        fill="#064d36"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={22}
                      />
                      <Bar
                        dataKey="Musholla"
                        fill="#0b8c87"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
              <p className="mt-1 text-center text-[11px] text-[#64748b] md:hidden">
                Geser grafik ke samping untuk melihat seluruh kecamatan
              </p>
            </div>
          ) : (
            <PortalTableView districtRecaps={districtRecaps} embedded />
          )}
        </Card>
      </div>

      <div className="lg:col-span-4">
        <Card
          title="Distribusi Status Pendataan"
          subtitle="Proporsi status verifikasi seluruh entitas terdaftar"
        >
          <div className="relative h-[220px] w-full min-w-0">
            {isMounted ? (
              <ResponsiveContainer
                width="100%"
                height={220}
                minWidth={0}
                minHeight={220}
              >
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={80}
                    paddingAngle={totalStatusCount > 0 ? 3 : 0}
                    stroke="none"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  {totalStatusCount > 0 ? (
                    <Tooltip
                      contentStyle={{
                        borderRadius: "10px",
                        borderColor: "#e2e8f0",
                        fontSize: "12px",
                      }}
                    />
                  ) : null}
                </PieChart>
              </ResponsiveContainer>
            ) : null}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-bold tabular-nums text-[#172b24]">
                {totalStatusCount}
              </span>
              <span className="text-[11px] text-[#64748b]">Total Entitas</span>
            </div>
          </div>

          {totalStatusCount === 0 ? (
            <p className="mt-3 rounded-lg bg-[#f4f7f5] p-3 text-center text-xs text-[#64748b]">
              Belum ada entitas masjid/musholla yang terdaftar di database.
            </p>
          ) : (
            <div className="mt-3 space-y-2 border-t border-[#e2e8f0] pt-3">
              {statusDistribution.map((item, idx) => {
                const color =
                  STATUS_COLORS[idx % STATUS_COLORS.length] ?? "#64748b";
                const pct = Math.round((item.count / totalStatusCount) * 100);
                return (
                  <div
                    key={item.status}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-[#172b24]">{item.label}</span>
                    </div>
                    <span className="font-semibold tabular-nums text-[#172b24]">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}