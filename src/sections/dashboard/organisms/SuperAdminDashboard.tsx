"use client";

import { BarChart3 } from "lucide-react";
import { useState } from "react";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import { useDashboardApi } from "@/modules/dashboard/presentation/hooks/useDashboardApi";
import { AdminKpiGrid } from "@/sections/dashboard/molecules/AdminKpiGrid";
import { DistrictRecapTableCard } from "@/sections/dashboard/molecules/DistrictRecapTableCard";
import { LatestRegistrationsTableCard } from "@/sections/dashboard/molecules/LatestRegistrationsTableCard";
import { StatusPendataanDonutCard } from "@/sections/dashboard/molecules/StatusPendataanDonutCard";
import { SystemInfoCard } from "@/sections/dashboard/molecules/SystemInfoCard";

interface SuperAdminDashboardProps {
  readonly stats: AdminDashboardStatsDTO;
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

  return (
    <div className="flex flex-col gap-5">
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

      <AdminKpiGrid metrics={data.metrics} />

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <DistrictRecapTableCard districtRecap={data.districtRecap} />

        <div className="flex flex-col gap-5 lg:col-span-5">
          <StatusPendataanDonutCard metrics={data.metrics} />
          <SystemInfoCard
            loading={loading}
            onRefresh={() => void handleRefresh()}
          />
        </div>
      </section>

      <LatestRegistrationsTableCard registrations={data.latestRegistrations} />
    </div>
  );
}