import type { UserRole } from "@/libs/enums";
import type { MosqueVersionHistoryEntryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { MosqueProfileDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { MosqueVersionDiffViewer } from "@/sections/mosques/organisms/MosqueVersionDiffViewer";

interface MosqueDetailSectionProps {
  readonly mosque: MosqueProfileDTO;
  readonly history: readonly MosqueVersionHistoryEntryDTO[];
  readonly actorRole: typeof UserRole.ADMIN_LTMNU | typeof UserRole.SUPER_ADMIN;
}

export function MosqueDetailSection({ mosque, history, actorRole }: MosqueDetailSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
          Detail Profil &amp; Pemeriksaan Masjid
        </h1>
        <p className="mt-1 text-sm text-[#64748b]">
          Tinjau data masjid, lakukan pemeriksaan tahap Admin LTMNU, dan lihat perbandingan versi.
        </p>
      </div>

      <MosqueVersionDiffViewer mosque={mosque} history={history} actorRole={actorRole} />
    </div>
  );
}
