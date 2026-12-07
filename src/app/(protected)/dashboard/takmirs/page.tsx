import { redirect } from "next/navigation";
import { PrismaMosqueRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueRepository";
import { PrismaPublicPortalQueryAdapter } from "@/modules/portal/infrastructure/repo/PrismaPublicPortalQueryAdapter";
import { ListTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/ListTakmirNuAmanahUseCase";
import { ListTakmirsUseCase } from "@/modules/takmirs/application/usecases/ListTakmirsUseCase";
import { PrismaTakmirRepository } from "@/modules/takmirs/infrastructure/repo/PrismaTakmirRepository";
import { type TakmirReferenceLists, TakmirsSection } from "@/sections/takmirs/pages/TakmirsSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function DashboardTakmirsPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }

  if (!actor.mosqueId) {
    return (
      <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-6 text-sm text-[#b91c1c]">
        Akun Anda tidak terhubung dengan data masjid.
      </div>
    );
  }

  const repo = new PrismaTakmirRepository();
  const portalAdapter = new PrismaPublicPortalQueryAdapter();
  const mosqueRepo = new PrismaMosqueRepository();
  const [takmirsResult, amanahsResult, referenceItems, mosque] = await Promise.all([
    new ListTakmirsUseCase(repo).execute(actor),
    new ListTakmirNuAmanahUseCase(repo).execute(actor),
    portalAdapter.listActiveReferenceItems([
      "PENDIDIKAN_TERAKHIR",
      "JABATAN_TAKMIR",
      "BIDANG_TAKMIR",
      "KOMPETENSI_TAKMIR",
    ]),
    mosqueRepo.findMosqueBasicIdentity(actor.mosqueId),
  ]);

  const byType = (type: string) =>
    referenceItems.filter((r) => r.type === type).map((r) => r.label);

  const references: TakmirReferenceLists = {
    lastEducation: byType("PENDIDIKAN_TERAKHIR"),
    primaryRoles: byType("JABATAN_TAKMIR"),
    bidangList: byType("BIDANG_TAKMIR"),
    competencies: byType("KOMPETENSI_TAKMIR"),
  };

  return (
    <TakmirsSection
      mosqueId={actor.mosqueId}
      mosqueName={mosque?.name ?? "Masjid / Musholla"}
      ltmnuCode={mosque?.ltmnuCode ?? "-"}
      initialTakmirs={takmirsResult.ok ? takmirsResult.value : []}
      initialAmanahs={amanahsResult.ok ? amanahsResult.value : []}
      references={references}
    />
  );
}
