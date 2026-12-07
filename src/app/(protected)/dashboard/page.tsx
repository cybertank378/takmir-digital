import { redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { GetAdminDashboardStatsUseCase } from "@/modules/dashboard/application/usecases/GetAdminDashboardStatsUseCase";
import { PrismaAdminDashboardRepository } from "@/modules/dashboard/infrastructure/repo/PrismaAdminDashboardRepository";
import { GetPengurusDashboardUseCase } from "@/modules/mosques/application/usecases/GetPengurusDashboardUseCase";
import { PrismaMosqueRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueRepository";
import { DashboardSection } from "@/sections/dashboard/pages/DashboardSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function DashboardHomePage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }

  if (actor.role === UserRole.SUPER_ADMIN || actor.role === UserRole.ADMIN_LTMNU) {
    const statsRes = await new GetAdminDashboardStatsUseCase(
      new PrismaAdminDashboardRepository(),
    ).execute(actor);

    if (statsRes.ok) {
      return (
        <DashboardSection role={actor.role} actorName={actor.name} adminStats={statsRes.value} />
      );
    }
  }

  if (actor.mosqueId) {
    const result = await new GetPengurusDashboardUseCase(new PrismaMosqueRepository()).execute(
      actor,
    );
    if (result.ok) {
      return (
        <DashboardSection
          role={actor.role}
          actorName={actor.name}
          pengurusDashboard={result.value}
        />
      );
    }
  }

  return <DashboardSection role={actor.role} actorName={actor.name} />;
}
