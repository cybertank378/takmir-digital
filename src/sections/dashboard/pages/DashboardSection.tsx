"use client";

import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import { UserRole } from "@/libs/enums";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import type { PengurusDashboardDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { AdminLtmnuDashboard } from "@/sections/dashboard/organisms/AdminLtmnuDashboard";
import { PengurusMasjidDashboard } from "@/sections/dashboard/organisms/PengurusMasjidDashboard";
import { SuperAdminDashboard } from "@/sections/dashboard/organisms/SuperAdminDashboard";
import { Button } from "@/shared-ui/components/Button";

interface DashboardSectionProps {
  readonly role: UserRole;
  readonly actorName: string;
  readonly adminStats?: AdminDashboardStatsDTO;
  readonly pengurusDashboard?: PengurusDashboardDTO;
}

export function DashboardSection({
  role,
  actorName,
  adminStats,
  pengurusDashboard,
}: DashboardSectionProps) {
  const router = useRouter();

  const handleNavigate = (path: string) => () => {
    router.push(path);
  };

  if (role === UserRole.SUPER_ADMIN && adminStats) {
    return <SuperAdminDashboard stats={adminStats} />;
  }

  if (role === UserRole.ADMIN_LTMNU && adminStats) {
    return <AdminLtmnuDashboard stats={adminStats} />;
  }

  if (pengurusDashboard) {
    return <PengurusMasjidDashboard dashboard={pengurusDashboard} />;
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#dce6e7] bg-white p-6 text-sm text-[#172b24] shadow-xs">
      <p>
        Selamat datang, <strong>{actorName}</strong> ({role}).
      </p>
      {role === UserRole.PENGURUS_MASJID ? (
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="filled"
            color="primary"
            size="sm"
            onClick={handleNavigate(APP_ROUTES.DASHBOARD_PROFILE)}
          >
            Lengkapi Profil Masjid
          </Button>
          <Button
            type="button"
            variant="outline"
            color="secondary"
            size="sm"
            onClick={handleNavigate(APP_ROUTES.DASHBOARD_HELP)}
          >
            Bantuan &amp; Panduan
          </Button>
        </div>
      ) : null}
    </div>
  );
}
