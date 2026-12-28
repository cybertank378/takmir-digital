import type { ReactNode } from "react";
import { DashboardDetailField } from "@/sections/dashboard/atoms/DashboardDetailField";
import { Card } from "@/shared-ui/components/Card";
import { ProgressBar } from "@/shared-ui/components/ProgressBar";

interface DashboardDetailCardProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly headerAction?: ReactNode;
  readonly footer?: ReactNode;
  readonly locationValue: string;
  readonly fullAddress: string;
  readonly completionPercentage: number;
}

export function DashboardDetailCard({
  title,
  subtitle,
  headerAction,
  footer,
  locationValue,
  fullAddress,
  completionPercentage,
}: DashboardDetailCardProps) {
  return (
    <Card title={title} subtitle={subtitle} headerAction={headerAction}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DashboardDetailField label="Lokasi Wilayah" value={locationValue} subtext={fullAddress} />
        <div className="flex flex-col justify-center">
          <ProgressBar value={completionPercentage} label="Kelengkapan Profil Dasar" />
        </div>
      </div>
      {footer ? <div className="mt-4 border-t border-[#e2e8f0] pt-3">{footer}</div> : null}
    </Card>
  );
}
