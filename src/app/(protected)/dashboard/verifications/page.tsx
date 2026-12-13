import { redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { loadVerificationsPageData } from "@/modules/mosques/infrastructure/loaders/loadVerificationsPageData";
import { VerificationsSection } from "@/sections/verifications/pages/VerificationsSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function VerificationsPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }
  if (actor.role !== UserRole.ADMIN_LTMNU && actor.role !== UserRole.SUPER_ADMIN) {
    redirect("/dashboard");
  }

  const { initialData, initialMosques } = await loadVerificationsPageData(actor);

  return (
    <VerificationsSection
      initialData={initialData}
      initialMosques={initialMosques}
      userRole={actor.role}
    />
  );
}