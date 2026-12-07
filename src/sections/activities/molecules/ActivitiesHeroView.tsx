import { ActivitiesHeroCard } from "@/sections/activities/atoms/ActivitiesHeroCard";
import { ProgressBar } from "@/shared-ui/components/ProgressBar";

interface ActivitiesHeroViewProps {
  readonly title: string;
  readonly subtitle: string;
  readonly percentage: number;
  readonly answeredCount: number;
  readonly totalQuestions: number;
}

export function ActivitiesHeroView({
  title,
  subtitle,
  percentage,
  answeredCount,
  totalQuestions,
}: ActivitiesHeroViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <ActivitiesHeroCard title={title} subtitle={subtitle} />
      <ProgressBar
        value={percentage}
        label={`Progres Global (${answeredCount}/${totalQuestions} indikator terisi)`}
      />
    </div>
  );
}
