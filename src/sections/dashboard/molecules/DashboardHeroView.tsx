import type { ReactNode } from "react";
import { DashboardHeroCard } from "@/sections/dashboard/atoms/DashboardHeroCard";

export interface DashboardMetricItem {
  readonly label: string;
  readonly value: string | number;
  readonly icon: ReactNode;
  readonly valueClassName?: string;
  readonly featured?: boolean;
}

interface DashboardHeroViewProps {
  readonly metrics: readonly DashboardMetricItem[];
}

export function DashboardHeroView({ metrics }: DashboardHeroViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((item, idx) => (
        <DashboardHeroCard
          key={item.label}
          label={item.label}
          value={item.value}
          icon={item.icon}
          valueClassName={item.valueClassName}
          featured={item.featured ?? idx === 0}
        />
      ))}
    </div>
  );
}
