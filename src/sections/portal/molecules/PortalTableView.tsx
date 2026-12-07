import type { PublicDistrictRecapDTO } from "@/modules/portal/domain/types/PortalTypes";
import { PortalDetailField } from "@/sections/portal/atoms/PortalDetailField";
import { Card } from "@/shared-ui/components/Card";

interface PortalTableViewProps {
  readonly districtRecaps: readonly PublicDistrictRecapDTO[];
  readonly embedded?: boolean;
}

export function PortalTableView({ districtRecaps, embedded = false }: PortalTableViewProps) {
  const tableContent = (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b]">
            <th className="px-3 py-3">Kecamatan</th>
            <th className="px-3 py-3 text-right">Masjid (Verif / Total)</th>
            <th className="px-3 py-3 text-right">Musholla (Verif / Total)</th>
            <th className="px-3 py-3 text-right">Publik</th>
            <th className="px-3 py-3 text-right">Kelengkapan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
          {districtRecaps.map((d) => (
            <PortalDetailField key={d.districtCode} district={d} />
          ))}
        </tbody>
      </table>
    </div>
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
