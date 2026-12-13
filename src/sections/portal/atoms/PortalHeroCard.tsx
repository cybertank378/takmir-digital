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
    <Card
      className={
        featured ? "border-[#16734f]/35 bg-[#eaf5ef]/55 shadow-sm" : ""
      }
    >
      <div className="flex flex-col-reverse items-start justify-between gap-2.5 sm:flex-row sm:items-center sm:gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium leading-snug text-[#64748b] sm:text-xs">
            {label}
          </p>
          <p
            className={`mt-1 text-xl font-bold tabular-nums sm:text-2xl ${valueClassName}`}
          >
            {value}
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-[#64748b] sm:text-xs">
            {subtext}
          </p>
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${iconWrapClassName}`}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}