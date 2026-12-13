import { redirect } from "next/navigation";
import { PapanisasiSection } from "@/sections/papanisasi/pages/PapanisasiSection";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { canAccess } from "@/security/fieldGuard";

export default async function PapanisasiDashboardPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login?reason=session_expired");
  }

  if (!canAccess(actor.role, "mosque:papanisasi:read")) {
    redirect("/dashboard");
  }

  return <PapanisasiSection role={actor.role} />;
}
