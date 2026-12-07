import { Flag } from "lucide-react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { SuperAdminPublicationsWorkspace } from "@/sections/publications/organisms/SuperAdminPublicationsWorkspace";

interface PublicationsSectionProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

export function PublicationsSection({ initialMosques }: PublicationsSectionProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
          <Flag className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
            Persetujuan Publikasi
          </h1>
          <p className="mt-0.5 text-sm text-[#64748b]">
            Telaah dan setujui data masjid yang akan dipublikasikan ke portal publik TakmirDigital.
          </p>
        </div>
      </div>

      <SuperAdminPublicationsWorkspace initialMosques={initialMosques} />
    </div>
  );
}
