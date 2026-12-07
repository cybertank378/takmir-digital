import { MosqueProfileHeroCard } from "@/sections/mosque-profile/atoms/MosqueProfileHeroCard";

interface MosqueProfileHeroViewProps {
  readonly completionPercentage: number;
  readonly version: number;
}

export function MosqueProfileHeroView({
  completionPercentage,
  version,
}: MosqueProfileHeroViewProps) {
  return <MosqueProfileHeroCard completionPercentage={completionPercentage} version={version} />;
}
