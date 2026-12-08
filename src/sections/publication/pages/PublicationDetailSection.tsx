"use client";

import Link from "next/link";
import type { UserRole } from "@/libs/enums";
import { PublicationDetailView } from "@/sections/publication/organisms/PublicationDetailView";

interface PublicationDetailSectionProps {
    readonly publicationId: string;
    readonly role: UserRole;
}

export function PublicationDetailSection({
    publicationId,
    role,
}: PublicationDetailSectionProps) {
    return (
        <PublicationDetailView publicationId={publicationId} role={role} />
    );
}