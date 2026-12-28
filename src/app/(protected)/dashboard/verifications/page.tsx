import { redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { loadVerificationsPageData } from "@/modules/mosques/infrastructure/loaders/loadVerificationsPageData";
import { VerificationsSection } from "@/sections/verifications/pages/VerificationsSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

interface VerificationsPageProps {
  readonly searchParams?: Promise<{ readonly mode?: string }>;
}

export default async function VerificationsPage({ searchParams }: VerificationsPageProps) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }
  if (actor.role !== UserRole.ADMIN_LTMNU && actor.role !== UserRole.SUPER_ADMIN) {
    redirect("/dashboard");
  }

  const resolvedSearchParams = searchParams ? await searchParams : {};
  const initialMode = resolvedSearchParams.mode === "accounts" ? "accounts" : "mosques";

  const { initialData, initialMosques, scopeError } = await loadVerificationsPageData(actor);

  const assignedDistrictName =
    actor.role === UserRole.ADMIN_LTMNU ? (actor.districtName ?? actor.districtCode ?? null) : null;

  return (
    <VerificationsSection
      initialData={initialData}
      initialMosques={initialMosques}
      userRole={actor.role}
      assignedDistrictName={assignedDistrictName}
      initialMode={initialMode}
      scopeError={scopeError}
    />
  );
}
