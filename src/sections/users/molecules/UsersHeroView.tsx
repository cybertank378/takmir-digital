import { Shield } from "lucide-react";
import type { AccountDashboardStats } from "@/modules/users/domain/types/UserTypes";
import { UsersHeroCard } from "@/sections/users/atoms/UsersHeroCard";
import { PengurusIcon } from "@/shared-ui/components/Icons";

interface UsersHeroViewProps {
  readonly stats: AccountDashboardStats;
}

export function UsersHeroView({ stats }: UsersHeroViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <UsersHeroCard
        label="Total Akun"
        value={stats.totalAccounts}
        icon={<PengurusIcon className="h-5 w-5 text-[#16734f]" strokeWidth={1.75} />}
      />
      <UsersHeroCard
        label="Super Admin"
        value={stats.superAdminCount}
        icon={<Shield className="h-5 w-5 text-[#064d36]" strokeWidth={1.75} />}
      />
      <UsersHeroCard
        label="Admin LTMNU"
        value={stats.adminLtmnuCount}
        icon={<Shield className="h-5 w-5 text-[#0b8c87]" strokeWidth={1.75} />}
      />
      <UsersHeroCard
        label="Pengurus Masjid"
        value={stats.pengurusMasjidCount}
        icon={<PengurusIcon className="h-5 w-5 text-[#078447]" strokeWidth={1.75} />}
      />
    </div>
  );
}
