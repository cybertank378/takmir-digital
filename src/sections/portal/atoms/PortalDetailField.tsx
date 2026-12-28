import type { PublicDistrictRecapDTO } from "@/modules/portal/domain/types/PortalTypes";
import { TableCell, TableRow } from "@/shared-ui/components/Table";

interface PortalDetailFieldProps {
  readonly district: PublicDistrictRecapDTO;
}

export function PortalDetailField({ district }: PortalDetailFieldProps) {
  return (
    <TableRow className="hover:bg-[#f4f7f5]">
      <TableCell className="px-3 py-2.5 font-medium text-[#172b24]">
        {district.districtName}
      </TableCell>
      <TableCell className="px-3 py-2.5 text-right text-[#172b24]">
        {district.verifiedMosques} / {district.totalMosques}
      </TableCell>
      <TableCell className="px-3 py-2.5 text-right text-[#172b24]">
        {district.verifiedMushollas} / {district.totalMushollas}
      </TableCell>
      <TableCell className="px-3 py-2.5 text-right font-semibold text-[#064d36]">
        {district.publishedCount}
      </TableCell>
      <TableCell className="px-3 py-2.5 text-right text-[#64748b]">
        {district.averageCompletionPercentage}%
      </TableCell>
    </TableRow>
  );
}
