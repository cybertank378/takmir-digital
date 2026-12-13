"use client";

import {
    AlertCircle,
    BellRing,
    CheckCheck,
    ChevronLeft,
    ChevronRight,
    Inbox,
    RefreshCw,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { UserRole } from "@/libs/enums";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import { useNotificationApi } from "@/modules/notifications/presentation/hooks/useNotificationApi";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import {
    type NotificationCategoryFilter,
    NotificationFilterBar,
    type NotificationTabKey,
} from "@/sections/notifications/molecules/NotificationFilterBar";
import { NotificationItemCard } from "@/sections/notifications/molecules/NotificationItemCard";
import {
    NOTIFICATIONS_UPDATED_EVENT,
    notifyNotificationsChanged,
} from "@/sections/notifications/utils/notificationHelpers";
import { Button } from "@/shared-ui/components/Button";

export interface NotificationCenterWorkspaceProps {
    readonly role?: DomainUserRole;
}

const SKELETON_KEYS = ["skeleton-1", "skeleton-2", "skeleton-3"] as const;
const PAGE_LIMIT = 10;

export function NotificationCenterWorkspace({
    role = UserRole.PENGURUS_MASJID,
}: NotificationCenterWorkspaceProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<NotificationTabKey>("ALL");
    const [selectedCategory, setSelectedCategory] =
        useState<NotificationCategoryFilter>("ALL");
    const [searchInput, setSearchInput] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);

    const {
        notifications,
        unreadCount,
        pagination,
        isLoading,
        isSubmitting,
        error,
        clearError,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        restoreNotification,
    } = useNotificationApi();

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchInput.trim());
            setPage(1);
        }, 300);

        return () => window.clearTimeout(timer);
    }, [searchInput]);

    const loadNotifications = useCallback(async () => {
        await fetchNotifications({
            page,
            limit: PAGE_LIMIT,
            category: selectedCategory === "ALL" ? undefined : selectedCategory,
            isRead: activeTab === "UNREAD" ? false : undefined,
            includeDeleted: activeTab === "ARCHIVED",
            search: debouncedSearch || undefined,
        });
    }, [fetchNotifications, page, selectedCategory, activeTab, debouncedSearch]);

    useEffect(() => {
        void loadNotifications();
    }, [loadNotifications]);

    useEffect(() => {
        const handleSync = () => {
            void loadNotifications();
        };

        window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
        return () =>
            window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
    }, [loadNotifications]);

    const handleMarkAsRead = async (id: string) => {
        const res = await markAsRead(id);
        if (!res.ok) return;
        notifyNotificationsChanged();
        if (activeTab === "UNREAD") void loadNotifications();
    };

    const handleMarkAllAsRead = async () => {
        const res = await markAllAsRead();
        if (!res.ok) return;
        notifyNotificationsChanged();
        if (activeTab === "UNREAD") void loadNotifications();
    };

    const handleArchive = async (id: string) => {
        const res = await deleteNotification(id);
        if (!res.ok) return;
        notifyNotificationsChanged();
        void loadNotifications();
    };

    const handleRestore = async (id: string) => {
        const res = await restoreNotification(id);
        if (!res.ok) return;
        notifyNotificationsChanged();
        void loadNotifications();
    };

    const handleNavigate = async (
        href: string,
        notification: NotificationResponseDTO,
    ) => {
        if (!notification.isRead && activeTab !== "ARCHIVED") {
            const res = await markAsRead(notification.id);
            if (res.ok) notifyNotificationsChanged();
        }
        router.push(href);
    };

    return (
        <section className="space-y-5">
            {/* HEADER SUMMARY */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <BellRing size={20} />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-extrabold text-slate-900">
                                Kotak Masuk &amp; Log Notifikasi Sistem
                            </h2>
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                                {unreadCount} Belum Dibaca
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Pemberitahuan otomatis untuk perubahan status akun, verifikasi
                            masjid, dan publikasi portal.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        color="secondary"
                        disabled={isLoading}
                        leftIcon={
                            <RefreshCw
                                size={14}
                                className={isLoading ? "animate-spin" : undefined}
                            />
                        }
                        onClick={() => void loadNotifications()}
                    >
                        Segarkan
                    </Button>

                    {unreadCount > 0 && activeTab !== "ARCHIVED" ? (
                        <Button
                            size="sm"
                            variant="filled"
                            color="primary"
                            leftIcon={CheckCheck}
                            disabled={isSubmitting}
                            onClick={() => void handleMarkAllAsRead()}
                        >
                            Tandai Semua Dibaca
                        </Button>
                    ) : null}
                </div>
            </div>

            {/* FILTER BAR MOLECULE */}
            <NotificationFilterBar
                activeTab={activeTab}
                unreadCount={unreadCount}
                selectedCategory={selectedCategory}
                searchValue={searchInput}
                onTabChange={(nextTab) => {
                    setActiveTab(nextTab);
                    setPage(1);
                }}
                onCategoryChange={(nextCategory) => {
                    setSelectedCategory(nextCategory);
                    setPage(1);
                }}
                onSearchChange={setSearchInput}
            />

            {/* ERROR ALERT */}
            {error ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                    <div className="flex items-center gap-2">
                        <AlertCircle size={16} className="shrink-0" />
                        <span className="font-semibold">{error.message}</span>
                    </div>
                    <Button size="sm" variant="ghost" color="error" onClick={clearError}>
                        Tutup
                    </Button>
                </div>
            ) : null}

            {/* NOTIFICATION LIST */}
            {isLoading ? (
                <div className="space-y-3">
                    {SKELETON_KEYS.map((key) => (
                        <div
                            key={key}
                            className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
                        >
                            <div className="h-4 w-40 rounded bg-slate-200" />
                            <div className="mt-3 h-4 w-3/4 rounded bg-slate-100" />
                            <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
                        </div>
                    ))}
                </div>
            ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Inbox size={22} />
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-slate-800">
                        {activeTab === "ARCHIVED"
                            ? "Arsip Notifikasi Kosong"
                            : activeTab === "UNREAD"
                                ? "Semua Notifikasi Sudah Dibaca"
                                : "Belum Ada Notifikasi"}
                    </h3>
                    <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                        {activeTab === "ARCHIVED"
                            ? "Notifikasi yang Anda arsipkan akan tersimpan di sini dan dapat dipulihkan kapan saja."
                            : "Sistem menampilkan pemberitahuan otomatis setiap kali ada pengajuan atau keputusan verifikasi."}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {notifications.map((item) => (
                        <NotificationItemCard
                            key={item.id}
                            notification={item}
                            role={role}
                            isArchived={activeTab === "ARCHIVED"}
                            isSubmitting={isSubmitting}
                            onMarkAsRead={(id) => void handleMarkAsRead(id)}
                            onArchive={(id) => void handleArchive(id)}
                            onRestore={(id) => void handleRestore(id)}
                            onNavigate={(href, notif) => void handleNavigate(href, notif)}
                        />
                    ))}
                </div>
            )}

            {/* PAGINATION */}
            {pagination.totalPages > 1 ? (
                <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-xs sm:flex-row">
                    <p className="font-medium text-slate-500">
                        Halaman{" "}
                        <span className="font-bold text-slate-800">{pagination.page}</span>{" "}
                        dari{" "}
                        <span className="font-bold text-slate-800">
                            {pagination.totalPages}
                        </span>{" "}
                        ({pagination.total} notifikasi)
                    </p>

                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            color="secondary"
                            leftIcon={ChevronLeft}
                            disabled={pagination.page <= 1 || isLoading}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                        >
                            Sebelumnya
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            color="secondary"
                            rightIcon={ChevronRight}
                            disabled={pagination.page >= pagination.totalPages || isLoading}
                            onClick={() =>
                                setPage((p) => Math.min(pagination.totalPages, p + 1))
                            }
                        >
                            Berikutnya
                        </Button>
                    </div>
                </div>
            ) : null}
        </section>
    );
}

export default NotificationCenterWorkspace;