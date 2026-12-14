"use client";

import {
    AlertCircle,
    ArrowRight,
    Bell,
    Check,
    CheckCheck,
    Clock,
    Inbox,
    Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { UserRole } from "@/libs/enums";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import { useNotificationApi } from "@/modules/notifications/presentation/hooks/useNotificationApi";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { NotificationCategoryBadge } from "@/sections/notifications/atoms/NotificationCategoryBadge";
import { NotificationUnreadDot } from "@/sections/notifications/atoms/NotificationUnreadDot";
import { NotificationWaBadge } from "@/sections/notifications/atoms/NotificationWaBadge";
import { useNotificationAutoSync } from "@/sections/notifications/hooks/useNotificationAutoSync";
import {
    formatRelativeNotificationTime,
    NOTIFICATIONS_UPDATED_EVENT,
    notifyNotificationsChanged,
    resolveNotificationTargetHref,
} from "@/sections/notifications/utils/notificationHelpers";
import { Button } from "@/shared-ui/components/Button";

export interface NotificationBellDropdownProps {
    readonly role?: DomainUserRole;
}

const POLL_INTERVAL_MS = 45_000;

export function NotificationBellDropdown({
    role = UserRole.PENGURUS_MASJID,
}: NotificationBellDropdownProps) {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useNotificationAutoSync();

    const {
        notifications,
        unreadCount,
        isLoading,
        isSubmitting,
        error,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
    } = useNotificationApi();

    const loadPreview = useCallback(async () => {
        await fetchNotifications({ page: 1, limit: 6, includeDeleted: false });
    }, [fetchNotifications]);

    useEffect(() => {
        void loadPreview();

        const intervalId = window.setInterval(() => {
            if (document.visibilityState === "visible") {
                void loadPreview();
            }
        }, POLL_INTERVAL_MS);

        const handleSync = () => {
            void loadPreview();
        };

        window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
        return () => {
            window.clearInterval(intervalId);
            window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
        };
    }, [loadPreview]);

    useEffect(() => {
        if (!isOpen) return;

        const handleOutside = (event: MouseEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    const handleToggle = () => {
        setIsOpen((prev) => {
            const next = !prev;
            if (next) void loadPreview();
            return next;
        });
    };

    const handleMarkSingleRead = async (id: string) => {
        const res = await markAsRead(id);
        if (res.ok) notifyNotificationsChanged();
    };

    const handleMarkAllRead = async () => {
        const res = await markAllAsRead();
        if (res.ok) notifyNotificationsChanged();
    };

    const handleSelectItem = async (item: NotificationResponseDTO) => {
        if (!item.isRead) {
            const res = await markAsRead(item.id);
            if (res.ok) notifyNotificationsChanged();
        }
        setIsOpen(false);
        router.push(resolveNotificationTargetHref(item, role));
    };

    return (
        <div className="relative z-50 shrink-0" ref={containerRef}>
            <div className="relative">
                <Button
                    size="lg"
                    iconOnly
                    variant={isOpen ? "label" : "ghost"}
                    color={isOpen ? "primary" : "secondary"}
                    leftIcon={Bell}
                    onClick={handleToggle}
                    title="Notifikasi"
                    aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
                    aria-expanded={isOpen}
                    className="rounded-xl border border-white/25 bg-white/10 !text-white hover:bg-white/20 md:border-slate-200/90 md:bg-slate-50/70 md:!text-slate-600 md:hover:bg-slate-100"
                />

                {unreadCount > 0 ? (
                    <span className="pointer-events-none absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                ) : null}
            </div>

            {isOpen ? (
                <div className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-3 sm:w-[25rem]">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
                        <div className="flex items-center gap-2">
                            <h2 className="text-xs font-extrabold text-slate-900">
                                Notifikasi
                            </h2>
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                {unreadCount} baru
                            </span>
                        </div>

                        {unreadCount > 0 ? (
                            <Button
                                size="sm"
                                variant="ghost"
                                color="primary"
                                leftIcon={CheckCheck}
                                disabled={isSubmitting}
                                onClick={() => void handleMarkAllRead()}
                            >
                                Tandai dibaca
                            </Button>
                        ) : null}
                    </div>

                    <div className="max-h-[22rem] divide-y divide-slate-100 overflow-y-auto">
                        {isLoading && notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-2 py-10 text-slate-400">
                                <Loader2 size={20} className="animate-spin text-emerald-600" />
                                <p className="text-xs font-medium">Memuat notifikasi...</p>
                            </div>
                        ) : error && notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
                                <AlertCircle size={20} className="text-red-500" />
                                <p className="text-xs font-bold text-slate-700">
                                    Gagal memuat notifikasi
                                </p>
                                <p className="text-[11px] text-slate-500">{error.message}</p>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    color="primary"
                                    onClick={() => void loadPreview()}
                                >
                                    Coba lagi
                                </Button>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-1.5 px-6 py-10 text-center">
                                <Inbox size={20} className="text-slate-400" />
                                <p className="text-xs font-bold text-slate-700">
                                    Belum ada notifikasi
                                </p>
                                <p className="text-[11px] text-slate-400">
                                    Pembaruan status verifikasi dan publikasi akan tampil di sini.
                                </p>
                            </div>
                        ) : (
                            notifications.map((item) => (
                                <div
                                    key={item.id}
                                    className={`flex items-start gap-2.5 px-4 py-3 transition-colors ${item.isRead
                                            ? "bg-white hover:bg-slate-50/90"
                                            : "bg-emerald-50/40 hover:bg-emerald-50/70"
                                        }`}
                                >
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => void handleSelectItem(item)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                void handleSelectItem(item);
                                            }
                                        }}
                                        className="min-w-0 flex-1 cursor-pointer text-left"
                                    >
                                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                            <NotificationUnreadDot isRead={item.isRead} />
                                            <NotificationCategoryBadge category={item.category} />
                                            <NotificationWaBadge status={item.waStatus} />
                                        </div>

                                        <p className="line-clamp-1 text-xs font-bold text-slate-900">
                                            {item.title}
                                        </p>
                                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                                            {item.message}
                                        </p>

                                        <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] font-medium text-slate-400">
                                            <span className="truncate">
                                                {item.metadata?.mosqueName ?? item.stateCode}
                                            </span>
                                            <span className="inline-flex shrink-0 items-center gap-1">
                                                <Clock size={10} />
                                                {formatRelativeNotificationTime(item.createdAt)}
                                            </span>
                                        </div>
                                    </div>

                                    {!item.isRead ? (
                                        <Button
                                            size="sm"
                                            iconOnly
                                            variant="outline"
                                            color="primary"
                                            leftIcon={Check}
                                            disabled={isSubmitting}
                                            onClick={() => void handleMarkSingleRead(item.id)}
                                            title="Tandai sudah dibaca"
                                            aria-label="Tandai sudah dibaca"
                                        />
                                    ) : null}
                                </div>
                            ))
                        )}
                    </div>

                    <div className="border-t border-slate-100 bg-slate-50/70 p-2.5">
                        <Button
                            size="sm"
                            variant="outline"
                            color="primary"
                            fullWidth
                            rightIcon={ArrowRight}
                            onClick={() => {
                                setIsOpen(false);
                                router.push(APP_ROUTES.DASHBOARD_NOTIFICATIONS);
                            }}
                        >
                            Lihat Pusat Notifikasi
                        </Button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}