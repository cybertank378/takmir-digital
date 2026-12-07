import { ApprovalsDetailField } from "@/sections/approvals/atoms/ApprovalsDetailField";

interface ApprovalsDetailCardProps {
  readonly districtName: string;
  readonly subDistrictName: string;
  readonly completionPercentage: number;
  readonly version: number;
}

export function ApprovalsDetailCard({
  districtName,
  subDistrictName,
  completionPercentage,
  version,
}: ApprovalsDetailCardProps) {
  return (
    <dl className="grid grid-cols-1 gap-4 rounded-lg border border-[#e2e8f0] bg-[#f4f7f5] p-4 text-sm sm:grid-cols-2">
      <ApprovalsDetailField label="Wilayah" value={`${districtName} / ${subDistrictName}`} />
      <ApprovalsDetailField
        label="Kelengkapan & Versi"
        value={`${completionPercentage}% · v${version}`}
        valueClassName="font-semibold tabular-nums text-[#064d36]"
      />
    </dl>
  );
}
