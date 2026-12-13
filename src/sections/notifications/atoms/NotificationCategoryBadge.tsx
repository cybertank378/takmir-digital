"use client";

import { NotificationCategory } from "@/libs/enums";
import { Badge, type BadgeColor } from "@/shared-ui/components/Badge";

export interface NotificationCategoryBadgeProps {
    readonly category: NotificationCategory;
}

const CATEGORY_CONFIG: Record<
    NotificationCategory,
    { readonly label: string; readonly color: BadgeColor }
> = {
    [NotificationCategory.ACCOUNT]: {
        label: "Akun",
        color: "info",
    },
    [NotificationCategory.VERIFICATION]: {
        label: "Verifikasi",
        color: "warning",
    },
    [NotificationCategory.PUBLICATION]: {
        label: "Publikasi",
        color: "success",
    },
    [NotificationCategory.BRANDING]: {
        label: "Branding / QR",
        color: "primary",
    },
    [NotificationCategory.SYSTEM]: {
        label: "Sistem",
        color: "secondary",
    },
};

export function NotificationCategoryBadge({
    category,
}: NotificationCategoryBadgeProps) {
    const config = CATEGORY_CONFIG[category] ?? {
        label: String(category),
        color: "secondary" as const,
    };

    return (
        <Badge
            variant="soft"
            color={config.color}
            className="px-2 py-0.5 text-[10px] font-bold"
        >
            {config.label}
        </Badge>
    );
}