"use client";

import type { ReactNode } from "react";
import Card from "@/shared-ui/components/Card";

interface MasterDataStatCardProps {
  readonly label: string;
  readonly value: number;
  readonly icon: ReactNode;
  readonly iconContainerClassName?: string;
}

export function MasterDataStatCard({
  label,
  value,
  icon,
  iconContainerClassName = "bg-[#eaf5ef] text-[#16734f]",
}: MasterDataStatCardProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#64748b]">{label}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#172b24]">{value}</p>
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconContainerClassName}`}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}
