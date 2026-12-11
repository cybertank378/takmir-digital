import { Building2, CheckCircle2, MapPin, Users } from "lucide-react";
import type { PublicDashboardDTO } from "@/modules/portal/domain/types/PortalTypes";
import { PortalHeroCard } from "@/sections/portal/atoms/PortalHeroCard";
import { MasjidIcon, PengurusIcon } from "@/shared-ui/components/Icons";

interface PortalHeroViewProps {
  readonly summary: PublicDashboardDTO["summary"];
}

export function PortalHeroView({ summary }: PortalHeroViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <PortalHeroCard
        label="Masjid & Musholla Publik"
        value={summary.totalPublishedMosques + summary.totalPublishedMushollas}
        subtext={`${summary.totalPublishedMosques} Masjid · ${summary.totalPublishedMushollas} Musholla`}
        valueClassName="text-[#064d36]"
        featured
        icon={<MasjidIcon className="h-5 w-5" strokeWidth={1.75} />}
      />
      <PortalHeroCard
        label="Status Verifikasi"
        value={summary.totalVerifiedEntities}
        subtext={`Terverifikasi · ${summary.totalDraftEntities} Draft`}
        valueClassName="text-[#078447]"
        iconWrapClassName="bg-[#eaf5ef] text-[#078447]"
        icon={<CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />}
      />
      <PortalHeroCard
        label="Pengurus Takmir"
        value={summary.totalActiveTakmirs}
        subtext={`Aktif · ${summary.totalInactiveTakmirs} Nonaktif`}
        iconWrapClassName="bg-[#eaf5ef] text-[#16734f]"
        icon={<PengurusIcon className="h-5 w-5" strokeWidth={1.75} />}
      />
      <PortalHeroCard
        label="Rata-rata Kelengkapan"
        value={`${summary.averageCompletionPercentage}%`}
        subtext="Profil 5 Tahap"
        valueClassName="text-[#0b8c87]"
        iconWrapClassName="bg-[#e0f2fe] text-[#0b8c87]"
        icon={<MapPin className="h-5 w-5" strokeWidth={1.75} />}
      />
    </div>
  );
}
