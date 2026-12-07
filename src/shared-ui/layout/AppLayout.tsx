"use client";

import { type ReactNode, useState } from "react";
import { UserRole } from "@/libs/enums";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import AppSidebar, { type SidebarUserSummary } from "@/shared-ui/layout/AppSidebar";
import AppTopbar from "@/shared-ui/layout/AppTopbar";

interface AppLayoutProps {
  readonly children: ReactNode;
  readonly role?: DomainUserRole;
  readonly hasMosque?: boolean;
  readonly user?: SidebarUserSummary | null;
}

export default function AppLayout({
  children,
  role = UserRole.PENGURUS_MASJID,
  hasMosque = false,
  user,
}: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleOpenMobileSidebar = () => {
    setMobileOpen(true);
  };

  const handleCloseMobileSidebar = () => {
    setMobileOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f7f5] print:h-auto print:overflow-visible print:bg-white">
      {/* SIDEBAR */}
      <AppSidebar
        role={role}
        hasMosque={hasMosque}
        user={user}
        mobileOpen={mobileOpen}
        onClose={handleCloseMobileSidebar}
      />

      {/* RIGHT LAYOUT */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOPBAR */}
        <AppTopbar
          role={role}
          username={user?.name ?? undefined}
          email={user?.email ?? undefined}
          onMenuClick={handleOpenMobileSidebar}
        />

        {/* SCROLLABLE CONTENT */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          <div className="min-h-full w-full px-4 py-6 md:px-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
