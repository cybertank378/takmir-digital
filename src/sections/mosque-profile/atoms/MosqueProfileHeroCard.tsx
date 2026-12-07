import { ProgressBar } from "@/shared-ui/components/ProgressBar";

interface MosqueProfileHeroCardProps {
  readonly completionPercentage: number;
  readonly version: number;
}

export function MosqueProfileHeroCard({
  completionPercentage,
  version,
}: MosqueProfileHeroCardProps) {
  return (
    <ProgressBar
      value={completionPercentage}
      label={`Kelengkapan Profil Masjid (${completionPercentage}% · Versi ${version})`}
    />
  );
}
