import { redirect } from "next/navigation";
import { PublicationSection } from "@/sections/publication/pages/PublicationSection";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { canAccess } from "@/security/fieldGuard";

export default async function PublicationRequestListPage() {
    const actor = await getAuthenticatedActor();
    if (!actor) {
        redirect("/login");
    }

    if (!canAccess(actor.role, "mosque:publication:request")) {
        redirect("/dashboard");
    }

    return <PublicationSection role={actor.role} />;
}