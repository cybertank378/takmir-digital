import { redirect } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import { ReleaseNotesSection } from "@/sections/release-notes/pages/ReleaseNotesSection";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { canAccess } from "@/security/fieldGuard";

export default async function DashboardReleaseNotesPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect(APP_ROUTES.LOGIN);
  }
  if (!canAccess(actor.role, "release-notes:manage")) {
    redirect(APP_ROUTES.FORBIDDEN);
  }

  return <ReleaseNotesSection />;
}
