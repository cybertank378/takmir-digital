import type { ReactNode } from "react";
import { Card } from "@/shared-ui/components/Card";

interface VerificationsHeroCardProps {
  readonly label: string;
  readonly value: number;
  readonly icon: ReactNode;
  readonly valueClassName?: string;
  readonly iconWrapClassName?: string;
}

export function VerificationsHeroCard({
  label,
  value,
  icon,
  valueClassName = "text-[#172b24]",
  iconWrapClassName = "bg-[#eaf5ef] text-[#064d36]",
}: VerificationsHeroCardProps) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748b]">{label}</p>
          <p className={`mt-1 text-2xl font-bold tabular-nums ${valueClassName}`}>{value}</p>
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconWrapClassName}`}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}
