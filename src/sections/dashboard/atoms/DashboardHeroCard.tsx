import type { ReactNode } from "react";
import { Card } from "@/shared-ui/components/Card";

interface DashboardHeroCardProps {
  readonly label: string;
  readonly value: string | number;
  readonly icon: ReactNode;
  readonly valueClassName?: string;
  readonly featured?: boolean;
}

export function DashboardHeroCard({
  label,
  value,
  icon,
  valueClassName = "text-[#172b24]",
  featured = false,
}: DashboardHeroCardProps) {
  return (
    <Card elevated={featured} className={featured ? "border-[#16734f]/35 bg-[#eaf5ef]/55" : ""}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#64748b]">{label}</span>
        {icon}
      </div>
      <p className={`tabular-nums mt-2 text-2xl font-bold ${valueClassName}`}>{value}</p>
    </Card>
  );
}
