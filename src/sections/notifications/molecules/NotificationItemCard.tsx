"use client";

import { Archive, Check, ExternalLink, RotateCcw } from "lucide-react";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { NotificationCategoryBadge } from "@/sections/notifications/atoms/NotificationCategoryBadge";
import { NotificationUnreadDot } from "@/sections/notifications/atoms/NotificationUnreadDot";
import { NotificationWaBadge } from "@/sections/notifications/atoms/NotificationWaBadge";
import {
    formatRelativeNotificationTime,
    resolveNotificationTargetHref,
} from "@/sections/notifications/utils/notificationHelpers";
import { Button } from "@/shared-ui/components/Button";
import { MasjidIcon } from "@/shared-ui/components/Icons";

export interface NotificationItemCardProps {
    readonly notification: NotificationResponseDTO;
    readonly role: DomainUserRole;
    readonly isArchived?: boolean;
    readonly isSubmitting?: boolean;
    readonly onMarkAsRead: (id: string) => void;
    readonly onArchive: (id: string) => void;
    readonly onRestore: (id: string) => void;
    readonly onNavigate: (href: string, notification: NotificationResponseDTO) => void;
}

export function NotificationItemCard({
    notification,
    role,
    isArchived = false,
    isSubmitting = false,
    onMarkAsRead,
    onArchive,
    onRestore,
    onNavigate,
}: NotificationItemCardProps) {
    const targetHref = resolveNotificationTargetHref(notification, role);
    const { mosqueName, ltmnuCode, notes } = notification.metadata ?? {};
    const isMuted = notification.isRead || isArchived;

    return (
        <article
            className={`rounded-2xl border p-4 transition-colors ${isMuted
                ? "border-slate-200/90 bg-white hover:border-slate-300"
                : "border-emerald-600/30 bg-emerald-50/40 hover:border-emerald-600/50"
                }`}
        >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <NotificationUnreadDot isRead={isMuted} />
                        <NotificationCategoryBadge category={notification.category} />
                        <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                            {notification.stateCode}
                        </span>
                        <NotificationWaBadge
                            status={notification.waStatus}
                            errorMessage={notification.waError}
                        />
                        <span className="text-[11px] font-medium text-slate-400">
                            {formatRelativeNotificationTime(notification.createdAt)}
                        </span>
                    </div>

                    <h3 className="text-sm font-extrabold text-slate-900">
                        {notification.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                        {notification.message}
                    </p>

                    {mosqueName || ltmnuCode ? (
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                            <MasjidIcon size={13} className="text-emerald-600" />
                            <span>{mosqueName ?? "Data Masjid"}</span>
                            {ltmnuCode ? (
                                <span className="font-mono text-[10px] font-bold text-emerald-700">
                                    ({ltmnuCode})
                                </span>
                            ) : null}
                        </div>
                    ) : null}

                    {notes ? (
                        <p className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-xs text-slate-600">
                            <span className="font-bold text-slate-700">Catatan: </span>
                            {notes}
                        </p>
                    ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-col sm:items-end">
                    <Button
                        size="sm"
                        variant="filled"
                        color="primary"
                        rightIcon={ExternalLink}
                        onClick={() => onNavigate(targetHref, notification)}
                    >
                        Tindak Lanjuti
                    </Button>

                    <div className="flex items-center gap-1.5">
                        {!isMuted ? (
                            <Button
                                size="sm"
                                variant="outline"
                                color="primary"
                                leftIcon={Check}
                                disabled={isSubmitting}
                                onClick={() => onMarkAsRead(notification.id)}
                            >
                                Dibaca
                            </Button>
                        ) : null}

                        {isArchived ? (
                            <Button
                                size="sm"
                                variant="label"
                                color="success"
                                leftIcon={RotateCcw}
                                disabled={isSubmitting}
                                onClick={() => onRestore(notification.id)}
                            >
                                Pulihkan
                            </Button>
                        ) : (
                            <Button
                                size="sm"
                                variant="ghost"
                                color="secondary"
                                leftIcon={Archive}
                                disabled={isSubmitting}
                                onClick={() => onArchive(notification.id)}
                            >
                                Arsip
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}