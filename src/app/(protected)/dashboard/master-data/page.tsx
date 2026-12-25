import { redirect } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import { canModify } from "@/modules/master-data/domain/policies/MasterDataAuthorizationPolicy";
import { MasterDataSection } from "@/sections/master-data/pages/MasterDataSection";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { canAccess } from "@/security/fieldGuard";

export default async function DashboardMasterDataPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect(APP_ROUTES.LOGIN);
  }
  if (!canAccess(actor.role, "master-data:manage")) {
    redirect(APP_ROUTES.FORBIDDEN);
  }

  return <MasterDataSection canModify={canModify(actor.role)} />;
}
