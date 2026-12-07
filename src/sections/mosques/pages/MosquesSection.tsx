import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { AdminMosquesListView } from "@/sections/mosques/organisms/AdminMosquesListView";

interface MosquesSectionProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

export function MosquesSection({ initialMosques }: MosquesSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
          Direktori &amp; Verifikasi Masjid
        </h1>
        <p className="mt-1 text-sm text-[#64748b]">
          Pantau kelengkapan data, periksa profil pengajuan, dan tinjau riwayat perubahan versi
          masjid.
        </p>
      </div>

      <AdminMosquesListView initialMosques={initialMosques} />
    </div>
  );
}
