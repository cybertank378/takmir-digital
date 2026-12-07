import { ProgressBar } from "@/shared-ui/components/ProgressBar";

interface TakmirsHeroCardProps {
  readonly percentage: number;
  readonly label: string;
}

export function TakmirsHeroCard({ percentage, label }: TakmirsHeroCardProps) {
  return <ProgressBar value={percentage} label={label} />;
}
