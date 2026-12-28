import { redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { PublicationSection } from "@/sections/publication/pages/PublicationSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function SuperAdminPublicationsPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }
  if (actor.role !== UserRole.SUPER_ADMIN) {
    redirect("/dashboard");
  }

  return <PublicationSection role={UserRole.SUPER_ADMIN} />;
}
