import { TakmirsHeroCard } from "@/sections/takmirs/atoms/TakmirsHeroCard";

interface TakmirsHeroViewProps {
  readonly takmirCount: number;
  readonly amanahCount: number;
}

export function TakmirsHeroView({ takmirCount, amanahCount }: TakmirsHeroViewProps) {
  const completionPct = takmirCount > 0 ? (amanahCount > 0 ? 100 : 60) : 0;
  return (
    <TakmirsHeroCard
      percentage={completionPct}
      label={`Kelengkapan Data Takmir (${takmirCount} takmir, ${amanahCount} amanah NU)`}
    />
  );
}
