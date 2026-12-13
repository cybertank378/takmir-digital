import type { Metadata } from "next";
import { redirect } from "next/navigation";
import NotificationsSection from "@/sections/notifications/pages/NotificationsSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export const metadata: Metadata = {
    title: "Pusat Notifikasi | TakmirDigital LTMNU Kota Tangerang",
};

export default async function NotificationsPage() {
    const actor = await getAuthenticatedActor();
    if (!actor) {
        redirect("/login");
    }

    return <NotificationsSection role={actor.role} />;
}