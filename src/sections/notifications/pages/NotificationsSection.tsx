"use client";

import { Bell } from "lucide-react";
import { UserRole } from "@/libs/enums";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { NotificationCenterWorkspace } from "@/sections/notifications/organisms/NotificationCenterWorkspace";

export interface NotificationsSectionProps {
    readonly role?: DomainUserRole;
}

export function NotificationsSection({
    role = UserRole.PENGURUS_MASJID,
}: NotificationsSectionProps) {
    return (
        <div className="space-y-6">
            <header className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
                    <Bell className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
                        Pusat Notifikasi
                    </h1>
                    <p className="mt-0.5 text-sm text-[#64748b]">
                        Pemantauan status pengajuan, verifikasi, publikasi, dan pengiriman WhatsApp.
                    </p>
                </div>
            </header>

            <NotificationCenterWorkspace role={role} />
        </div>
    );
}

export default NotificationsSection;