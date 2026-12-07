import { redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { ListMosquesAdminUseCase } from "@/modules/mosques/application/usecases/ListMosquesAdminUseCase";
import { PrismaMosqueVerificationRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueVerificationRepository";
import { PublicationsSection } from "@/sections/publications/pages/PublicationsSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function SuperAdminPublicationsPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }
  if (actor.role !== UserRole.SUPER_ADMIN) {
    redirect("/dashboard");
  }

  const repo = new PrismaMosqueVerificationRepository();
  const useCase = new ListMosquesAdminUseCase(repo);
  const result = await useCase.execute(actor, {
    verificationStatus: "TERVERIFIKASI",
  });

  if (!result.ok) {
    redirect("/dashboard");
  }

  return <PublicationsSection initialMosques={result.value} />;
}
