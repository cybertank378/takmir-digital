import { CheckCircle2, Clock, UserCheck, XCircle } from "lucide-react";
import { VerificationsHeroCard } from "@/sections/verifications/atoms/VerificationsHeroCard";

interface VerificationsHeroViewProps {
  readonly total: number;
  readonly waiting: number;
  readonly active: number;
  readonly rejected: number;
}

export function VerificationsHeroView({
  total,
  waiting,
  active,
  rejected,
}: VerificationsHeroViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <VerificationsHeroCard
        label="Total Pendaftar"
        value={total}
        icon={<UserCheck className="h-5 w-5" strokeWidth={1.75} />}
      />
      <VerificationsHeroCard
        label="Menunggu Verifikasi"
        value={waiting}
        valueClassName="text-[#92400e]"
        iconWrapClassName="bg-[#fff3d8] text-[#92400e]"
        icon={<Clock className="h-5 w-5" strokeWidth={1.75} />}
      />
      <VerificationsHeroCard
        label="Akun Aktif"
        value={active}
        valueClassName="text-[#078447]"
        iconWrapClassName="bg-[#eaf5ef] text-[#078447]"
        icon={<CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />}
      />
      <VerificationsHeroCard
        label="Ditolak"
        value={rejected}
        valueClassName="text-[#b91c1c]"
        iconWrapClassName="bg-red-50 text-[#b91c1c]"
        icon={<XCircle className="h-5 w-5" strokeWidth={1.75} />}
      />
    </div>
  );
}
