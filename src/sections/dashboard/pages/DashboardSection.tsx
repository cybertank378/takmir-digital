import Link from "next/link";
import { UserRole } from "@/libs/enums";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import type { PengurusDashboardDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { AdminLtmnuDashboard } from "@/sections/dashboard/organisms/AdminLtmnuDashboard";
import { PengurusMasjidDashboard } from "@/sections/dashboard/organisms/PengurusMasjidDashboard";
import { SuperAdminDashboard } from "@/sections/dashboard/organisms/SuperAdminDashboard";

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
          <Link
            href="/dashboard/profile"
            className="inline-flex min-h-10 items-center rounded-xl bg-[#16734f] px-4 py-2 text-xs font-semibold text-white hover:bg-[#064d36]"
          >
            Lengkapi Profil Masjid
          </Link>
          <Link
            href="/dashboard/help"
            className="inline-flex min-h-10 items-center rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-semibold text-[#172b24] hover:bg-[#f4f8f6]"
          >
            Bantuan &amp; Panduan
          </Link>
        </div>
      ) : null}
    </div>
  );
}
