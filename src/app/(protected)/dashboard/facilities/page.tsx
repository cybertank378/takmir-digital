import { redirect } from "next/navigation";
import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import { ListBrandingRequestsUseCase } from "@/modules/branding-requests/application/usecases/ListBrandingRequestsUseCase";
import { PrismaBrandingRequestRepository } from "@/modules/branding-requests/infrastructure/repo/PrismaBrandingRequestRepository";
import { ListFacilitiesUseCase } from "@/modules/facilities/application/usecases/ListFacilitiesUseCase";
import { PrismaFacilityRepository } from "@/modules/facilities/infrastructure/repo/PrismaFacilityRepository";
import { PrismaMosqueRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueRepository";
import { FacilitiesSection } from "@/sections/facilities/pages/FacilitiesSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function DashboardFacilitiesPage() {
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

  const [facilitiesRes, requestsRes, mosque] = await Promise.all([
    new ListFacilitiesUseCase(new PrismaFacilityRepository()).execute(actor, {}),
    new ListBrandingRequestsUseCase(new PrismaBrandingRequestRepository()).execute(actor),
    new PrismaMosqueRepository().findMosqueBasicIdentity(actor.mosqueId),
  ]);

  const canPrintQr =
    mosque?.verificationStatus === VerificationStatus.TERVERIFIKASI &&
    mosque?.publicationStatus === PublicationStatus.DISETUJUI;

  return (
    <FacilitiesSection
      mosqueId={actor.mosqueId}
      mosqueName={mosque?.name ?? "Masjid / Musholla"}
      ltmnuCode={mosque?.ltmnuCode ?? "-"}
      canPrintQr={canPrintQr}
      verificationStatus={mosque?.verificationStatus}
      publicationStatus={mosque?.publicationStatus}
      initialSummary={
        facilitiesRes.ok ? facilitiesRes.value.summary : { totalTypes: 0, availableCount: 0 }
      }
      initialFacilities={facilitiesRes.ok ? facilitiesRes.value.items : []}
      initialRequests={requestsRes.ok ? requestsRes.value : []}
    />
  );
}
