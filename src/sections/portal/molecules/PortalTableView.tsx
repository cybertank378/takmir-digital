import type { PublicDistrictRecapDTO } from "@/modules/portal/domain/types/PortalTypes";
import { PortalDetailField } from "@/sections/portal/atoms/PortalDetailField";
import { Card } from "@/shared-ui/components/Card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface PortalTableViewProps {
  readonly districtRecaps: readonly PublicDistrictRecapDTO[];
  readonly embedded?: boolean;
}

export function PortalTableView({ districtRecaps, embedded = false }: PortalTableViewProps) {
  const tableContent = (
    <Table variant="plain">
      <TableHead>
        <TableRow className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b]">
          <TableHeaderCell className="px-3 py-3">Kecamatan</TableHeaderCell>
          <TableHeaderCell className="px-3 py-3 text-right">Masjid (Verif / Total)</TableHeaderCell>
          <TableHeaderCell className="px-3 py-3 text-right">
            Musholla (Verif / Total)
          </TableHeaderCell>
          <TableHeaderCell className="px-3 py-3 text-right">Publik</TableHeaderCell>
          <TableHeaderCell className="px-3 py-3 text-right">Kelengkapan</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody className="divide-y divide-[#e2e8f0] tabular-nums">
        {districtRecaps.map((d) => (
          <PortalDetailField key={d.districtCode} district={d} />
        ))}
      </TableBody>
    </Table>
  );

  if (embedded) {
    return tableContent;
  }

  return (
    <Card
      title="Tabel Rekapitulasi 13 Kecamatan"
      subtitle="Rincian jumlah masjid, musholla, publikasi, dan kelengkapan data"
    >
      {tableContent}
    </Card>
  );
}
