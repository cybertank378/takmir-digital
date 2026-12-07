import type { ReactNode } from "react";
import { Card } from "@/shared-ui/components/Card";

interface PortalHeroCardProps {
  readonly label: string;
  readonly value: string | number;
  readonly subtext: string;
  readonly icon: ReactNode;
  readonly valueClassName?: string;
  readonly iconWrapClassName?: string;
  readonly featured?: boolean;
}

export function PortalHeroCard({
  label,
  value,
  subtext,
  icon,
  valueClassName = "text-[#172b24]",
  iconWrapClassName = "bg-[#eaf5ef] text-[#064d36]",
  featured = false,
}: PortalHeroCardProps) {
  return (
    <Card elevated={featured} className={featured ? "border-[#16734f]/35 bg-[#eaf5ef]/55" : ""}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748b]">{label}</p>
          <p className={`mt-1 text-2xl font-bold tabular-nums ${valueClassName}`}>{value}</p>
          <p className="mt-1 text-xs tabular-nums text-[#64748b]">{subtext}</p>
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
