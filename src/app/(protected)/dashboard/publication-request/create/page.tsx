import { redirect } from "next/navigation";
import { CreatePublicationSection } from "@/sections/publication/pages/CreatePublicationSection";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { canAccess } from "@/security/fieldGuard";

export default async function CreatePublicationRequestPage() {
    const actor = await getAuthenticatedActor();
    if (!actor) {
        redirect("/login");
    }

    if (!canAccess(actor.role, "mosque:publication:request")) {
        redirect("/dashboard/publication-request");
    }

    return <CreatePublicationSection />;
}