"use client";

import type { UserRole } from "@/libs/enums";
import { PublicationView } from "@/sections/publication/organisms/PublicationView";

interface PublicationSectionProps {
    readonly role: UserRole;
}

export function PublicationSection({ role }: PublicationSectionProps) {
    return (
        <PublicationView role={role} />
    );
}