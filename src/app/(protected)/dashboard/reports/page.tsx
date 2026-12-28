import { redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { ListMosquesAdminUseCase } from "@/modules/mosques/application/usecases/ListMosquesAdminUseCase";
import { PrismaMosqueVerificationRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueVerificationRepository";
import { ReportsSection } from "@/sections/reports/pages/ReportsSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function DashboardReportsPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }
  if (actor.role !== UserRole.ADMIN_LTMNU && actor.role !== UserRole.SUPER_ADMIN) {
    redirect("/dashboard");
  }

  const repo = new PrismaMosqueVerificationRepository();
  const useCase = new ListMosquesAdminUseCase(repo);
  const result = await useCase.execute(actor, {});

  if (!result.ok) {
    redirect("/dashboard");
  }

  const assignedDistrictName =
    actor.role === UserRole.ADMIN_LTMNU ? (actor.districtName ?? actor.districtCode ?? null) : null;

  return (
    <ReportsSection
      initialMosques={result.value}
      actorRole={actor.role}
      assignedDistrictName={assignedDistrictName}
    />
  );
}
