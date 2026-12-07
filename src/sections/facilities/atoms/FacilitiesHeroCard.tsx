import type { ReactNode } from "react";
import { Card } from "@/shared-ui/components/Card";

interface FacilitiesHeroCardProps {
  readonly label: string;
  readonly value: number;
  readonly icon: ReactNode;
  readonly valueClassName?: string;
}

export function FacilitiesHeroCard({
  label,
  value,
  icon,
  valueClassName = "text-[#172b24]",
}: FacilitiesHeroCardProps) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#64748b]">{label}</span>
        {icon}
      </div>
      <p className={`tabular-nums mt-2 text-2xl font-bold ${valueClassName}`}>{value}</p>
    </Card>
  );
}
