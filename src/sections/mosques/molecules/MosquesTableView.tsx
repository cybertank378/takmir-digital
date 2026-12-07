import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { MosquesDetailField } from "@/sections/mosques/atoms/MosquesDetailField";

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
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b]">
            <th className="px-3 py-3">Masjid / Kode</th>
            <th className="px-3 py-3">Wilayah</th>
            <th className="px-3 py-3">Kelengkapan</th>
            <th className="px-3 py-3">Verifikasi</th>
            <th className="px-3 py-3">Publikasi</th>
            <th className="px-3 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#e2e8f0]">
          {mosques.map((mosque) => (
            <MosquesDetailField key={mosque.id} mosque={mosque} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
