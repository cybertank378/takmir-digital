import { CheckCircle2, Layers } from "lucide-react";
import type { FacilitySummaryDTO } from "@/modules/facilities/domain/types/FacilityTypes";
import { FacilitiesHeroCard } from "@/sections/facilities/atoms/FacilitiesHeroCard";

interface FacilitiesHeroViewProps {
  readonly summary: FacilitySummaryDTO;
}

export function FacilitiesHeroView({ summary }: FacilitiesHeroViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FacilitiesHeroCard
        label="Total Jenis Fasilitas"
        value={summary.totalTypes}
        icon={<Layers className="h-5 w-5 text-[#064d36]" strokeWidth={1.75} />}
      />
      <FacilitiesHeroCard
        label="Fasilitas Tersedia (Qty > 0)"
        value={summary.availableCount}
        valueClassName="text-[#16734f]"
        icon={<CheckCircle2 className="h-5 w-5 text-[#16734f]" strokeWidth={1.75} />}
      />
    </div>
  );
}
