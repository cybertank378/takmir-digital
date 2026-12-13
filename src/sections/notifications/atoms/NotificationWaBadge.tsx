"use client";

import { MessageSquare } from "lucide-react";
import { NotificationDeliveryStatus } from "@/libs/enums";
import { Badge, type BadgeColor } from "@/shared-ui/components/Badge";

export interface NotificationWaBadgeProps {
    readonly status: NotificationDeliveryStatus;
    readonly errorMessage?: string | null;
}

const WA_STATUS_CONFIG: Record<
    NotificationDeliveryStatus,
    { readonly label: string; readonly color: BadgeColor }
> = {
    [NotificationDeliveryStatus.PENDING]: {
        label: "WA Antre",
        color: "secondary",
    },
    [NotificationDeliveryStatus.SENT]: {
        label: "WA Terkirim",
        color: "success",
    },
    [NotificationDeliveryStatus.FAILED]: {
        label: "WA Gagal",
        color: "error",
    },
    [NotificationDeliveryStatus.SKIPPED]: {
        label: "WA Dilewati",
        color: "warning",
    },
};

export function NotificationWaBadge({
    status,
    errorMessage,
}: NotificationWaBadgeProps) {
    const config = WA_STATUS_CONFIG[status] ?? null;
    if (!config) {
        return null;
    }

    return (
        <span title={errorMessage?.trim() || undefined} className="inline-flex">
            <Badge
                variant="soft"
                color={config.color}
                className="gap-1 px-2 py-0.5 text-[10px] font-bold"
            >
                <MessageSquare size={10} aria-hidden="true" />
                {config.label}
            </Badge>
        </span>
    );
}