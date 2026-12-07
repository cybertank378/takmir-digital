import { redirect } from "next/navigation";
import { GetMosqueProfileUseCase } from "@/modules/mosques/application/usecases/GetMosqueProfileUseCase";
import { PrismaMosqueRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueRepository";
import { PrismaPublicPortalQueryAdapter } from "@/modules/portal/infrastructure/repo/PrismaPublicPortalQueryAdapter";
import {
  MosqueProfileSection,
  type ReferenceGroups,
} from "@/sections/mosque-profile/pages/MosqueProfileSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function DashboardProfilePage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }

  const profileResult = await new GetMosqueProfileUseCase(new PrismaMosqueRepository()).execute(
    actor,
  );

  if (!profileResult.ok) {
    return (
      <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-6 text-sm text-[#b91c1c]">
        {profileResult.error.message}
      </div>
    );
  }

  const portalAdapter = new PrismaPublicPortalQueryAdapter();
  const [districts, referenceItems] = await Promise.all([
    portalAdapter.listDistrictsWithSubDistricts(),
    portalAdapter.listActiveReferenceItems(),
  ]);

  const byType = (type: string) =>
    referenceItems.filter((r) => r.type === type).map((r) => r.label);

  const references: ReferenceGroups = {
    keNuanIdentity: byType("KE_NU_AN_IDENTITY"),
    strukturNu: byType("STRUKTUR_NU"),
    amaliahAswaja: byType("AMALIAH_ASWAJA"),
    tradisiKegiatan: byType("TRADISI_KEGIATAN"),
    fiqhMadzhab: byType("MAZHAB_FIKIH"),
    aqidahGuideline: byType("PEDOMAN_AKIDAH"),
    tasawufReference: byType("RUJUKAN_TASAWUF"),
    typology: byType("TIPOLOGI_MASJID"),
    karakteristikLingkungan: byType("KARAKTERISTIK_LINGKUNGAN"),
    fungsiUtama: byType("FUNGSI_UTAMA_MASJID"),
    landStatus: byType("STATUS_TANAH"),
    buildingStatus: byType("STATUS_BANGUNAN"),
  };

  return (
    <MosqueProfileSection
      initialProfile={profileResult.value}
      districts={districts}
      references={references}
    />
  );
}
