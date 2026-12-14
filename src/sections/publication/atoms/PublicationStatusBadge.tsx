"use client";

import type { PublicationStatus } from "@/libs/enums";
import type { PublicationSlaState } from "@/modules/publication/domain/types/PublicationMetadata";
import { Badge, type BadgeColor } from "@/shared-ui/components/Badge";

interface PublicationStatusBadgeProps {
    readonly status: PublicationStatus;
}

const STATUS_BADGE_CONFIG: Readonly<
    Record<
        PublicationStatus,
        { readonly label: string; readonly color: BadgeColor; readonly dot: string }
    >
> = {
    BELUM_DIAJUKAN: {
        label: "Belum Diajukan",
        color: "secondary",
        dot: "bg-slate-400",
    },
    MENUNGGU_PERSETUJUAN: {
        label: "Menunggu Validasi",
        color: "warning",
        dot: "bg-orange-500",
    },
    DISETUJUI: {
        label: "Disetujui & Tayang",
        color: "success",
        dot: "bg-emerald-600",
    },
    DITOLAK: {
        label: "Ditolak",
        color: "error",
        dot: "bg-red-500",
    },
};

export function PublicationStatusBadge({ status }: PublicationStatusBadgeProps) {
    const config = STATUS_BADGE_CONFIG[status];

    return (
        <Badge
            color={config.color}
            variant="soft"
            className="gap-1.5 font-semibold tracking-tight"
        >
            <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
            {config.label}
        </Badge>
    );
}

interface PublicationSlaBadgeProps {
    readonly slaState: PublicationSlaState;
    readonly remainingHours: number;
}

export function PublicationSlaBadge({
    slaState,
    remainingHours,
}: PublicationSlaBadgeProps) {
    if (slaState === "COMPLETED") {
        return (
            <Badge color="secondary" variant="outline">
                SLA Selesai
            </Badge>
        );
    }

    if (slaState === "OVERDUE") {
        const overdueHours = Math.abs(remainingHours);
        return (
            <Badge color="error" variant="soft" className="font-semibold">
                Lewat SLA ({overdueHours} jam)
            </Badge>
        );
    }

    if (slaState === "DUE_SOON") {
        return (
            <Badge color="warning" variant="soft" className="font-semibold">
                Segera Jatuh Tempo ({remainingHours} jam)
            </Badge>
        );
    }

    return (
        <Badge color="primary" variant="soft">
            Target SLA: {remainingHours} jam tersisa
        </Badge>
    );
}