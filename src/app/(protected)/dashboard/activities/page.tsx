import { redirect } from "next/navigation";
import { GetMosqueActivityAssessmentUseCase } from "@/modules/activities/application/usecases/GetMosqueActivityAssessmentUseCase";
import { PrismaActivityAssessmentRepository } from "@/modules/activities/infrastructure/repo/PrismaActivityAssessmentRepository";
import { ActivitiesSection } from "@/sections/activities/pages/ActivitiesSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function DashboardActivitiesPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }

  const result = await new GetMosqueActivityAssessmentUseCase(
    new PrismaActivityAssessmentRepository(),
  ).execute(actor);

  if (!result.ok) {
    return (
      <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-6 text-sm text-[#b91c1c]">
        {result.error.message}
      </div>
    );
  }

  return <ActivitiesSection initialAssessment={result.value} />;
}
