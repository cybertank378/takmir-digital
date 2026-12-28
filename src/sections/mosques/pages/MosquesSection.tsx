import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { AdminMosquesListView } from "@/sections/mosques/organisms/AdminMosquesListView";
import { Badge } from "@/shared-ui/components/Badge";

interface MosquesSectionProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
  readonly assignedDistrictName?: string | null;
}

export function MosquesSection({ initialMosques, assignedDistrictName }: MosquesSectionProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
            Direktori &amp; Verifikasi Masjid
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Pantau kelengkapan data, periksa profil pengajuan, dan tinjau riwayat perubahan versi
            masjid.
          </p>
        </div>
        {assignedDistrictName ? (
          <Badge variant="active">Wilayah Tugas: Kec. {assignedDistrictName}</Badge>
        ) : null}
      </div>

      <AdminMosquesListView
        initialMosques={initialMosques}
        assignedDistrictName={assignedDistrictName}
      />
    </div>
  );
}
