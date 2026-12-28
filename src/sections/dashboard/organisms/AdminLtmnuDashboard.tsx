"use client";

import { LayoutGrid } from "lucide-react";
import { useMemo } from "react";
import { VerificationStatus } from "@/libs/enums";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import { AdminLTMNUDistrictRecapCard } from "@/sections/dashboard/molecules/AdminLTMNUDistrictRecapCard";
import { AdminLTMNUKpiGrid } from "@/sections/dashboard/molecules/AdminLTMNUKpiGrid";
import { AdminLTMNUQuickActionsCard } from "@/sections/dashboard/molecules/AdminLTMNUQuickActionsCard";
import { AdminLTMNURecentRegistrationsCard } from "@/sections/dashboard/molecules/AdminLTMNURecentRegistrationsCard";
import { AdminLTMNUStatusDonutCard } from "@/sections/dashboard/molecules/AdminLTMNUStatusDonutCard";

interface AdminLTMNUDashboardProps {
  readonly stats: AdminDashboardStatsDTO;
  readonly heading?: string;
}

export function AdminLtmnuDashboard({
  stats,
  heading = "Dashboard Administrator",
}: AdminLTMNUDashboardProps) {
  const total = stats.metrics.totalMosques;
  const verifiedCount = stats.metrics.verifiedCount;
  const pendingCount = stats.metrics.pendingApprovalCount;

  const revisionCount = useMemo(
    () =>
      stats.statusBreakdown.find((item) => item.status === VerificationStatus.PERLU_REVISI)
        ?.count ?? 0,
    [stats.statusBreakdown],
  );

  return (
    <div className="flex flex-col gap-5">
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

      <AdminLTMNUKpiGrid
        total={total}
        pendingCount={pendingCount}
        verifiedCount={verifiedCount}
        revisionCount={revisionCount}
      />

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <AdminLTMNUStatusDonutCard
          total={total}
          verifiedCount={verifiedCount}
          pendingCount={pendingCount}
          revisionCount={revisionCount}
        />
        <AdminLTMNUDistrictRecapCard districtRecap={stats.districtRecap} />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <AdminLTMNURecentRegistrationsCard registrations={stats.latestRegistrations} />
        <AdminLTMNUQuickActionsCard pendingCount={pendingCount} />
      </section>
    </div>
  );
}
