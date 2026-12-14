import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { MosquesDetailField } from "@/sections/mosques/atoms/MosquesDetailField";
import {
  Table,
  TableBody,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface MosquesTableViewProps {
  readonly mosques: readonly AdminMosqueSummaryDTO[];
}

export function MosquesTableView({ mosques }: MosquesTableViewProps) {
  if (mosques.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#e2e8f0] py-12 text-center text-sm text-[#64748b]">
        Tidak ada data masjid yang sesuai dengan filter.
      </div>
    );
  }

  return (
    <Table variant="plain">
      <TableHead>
        <TableRow className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b]">
          <TableHeaderCell className="px-3 py-3">Masjid / Kode</TableHeaderCell>
          <TableHeaderCell className="px-3 py-3">Wilayah</TableHeaderCell>
          <TableHeaderCell className="px-3 py-3">Kelengkapan</TableHeaderCell>
          <TableHeaderCell className="px-3 py-3">Verifikasi</TableHeaderCell>
          <TableHeaderCell className="px-3 py-3">Publikasi</TableHeaderCell>
          <TableHeaderCell className="px-3 py-3 text-right">Aksi</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody className="divide-y divide-[#e2e8f0]">
        {mosques.map((mosque) => (
          <MosquesDetailField key={mosque.id} mosque={mosque} />
        ))}
      </TableBody>
    </Table>
  );
}
