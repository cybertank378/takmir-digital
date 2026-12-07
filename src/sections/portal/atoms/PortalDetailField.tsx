import type { PublicDistrictRecapDTO } from "@/modules/portal/domain/types/PortalTypes";

interface PortalDetailFieldProps {
  readonly district: PublicDistrictRecapDTO;
}

export function PortalDetailField({ district }: PortalDetailFieldProps) {
  return (
    <tr className="hover:bg-[#f4f7f5]">
      <td className="px-3 py-2.5 font-medium text-[#172b24]">{district.districtName}</td>
      <td className="px-3 py-2.5 text-right text-[#172b24]">
        {district.verifiedMosques} / {district.totalMosques}
      </td>
      <td className="px-3 py-2.5 text-right text-[#172b24]">
        {district.verifiedMushollas} / {district.totalMushollas}
      </td>
      <td className="px-3 py-2.5 text-right font-semibold text-[#064d36]">
        {district.publishedCount}
      </td>
      <td className="px-3 py-2.5 text-right text-[#64748b]">
        {district.averageCompletionPercentage}%
      </td>
    </tr>
  );
}
