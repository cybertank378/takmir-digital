"use client";

export interface NotificationUnreadDotProps {
    readonly isRead: boolean;
}

export function NotificationUnreadDot({ isRead }: NotificationUnreadDotProps) {
    if (isRead) {
        return null;
    }

    return (
        <span
            aria-label="Belum dibaca"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-600"
        />
    );
}