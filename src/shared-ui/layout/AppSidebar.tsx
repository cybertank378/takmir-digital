"use client";

import { Building2, ChevronsLeft, ChevronsRight, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { UserRole } from "@/libs/enums";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { roleConfig } from "@/security/rbacConfig";
import {
  getSidebarMenu,
  type SidebarGroup,
  type SidebarItem,
} from "@/security/sidebar/getSidebarMenu";
import { RecursiveSidebarItem } from "@/shared-ui/layout/sidebar/RecursiveSidebarItem";

export interface SidebarUserSummary {
  readonly id?: string;
  readonly name?: string | null;
  readonly email?: string | null;
  readonly role?: DomainUserRole;
}

interface AppSidebarProps {
  readonly role?: DomainUserRole;
  readonly hasMosque?: boolean;
  readonly user?: SidebarUserSummary | null;
  readonly mobileOpen: boolean;
  readonly onClose: () => void;
}

function getInitials(name?: string | null, fallback = "TD"): string {
  if (!name?.trim()) {
    return fallback;
  }

  const parts = name.trim().split(/\s+/);
  const first = parts[0] ?? "";
  const second = parts[1] ?? "";
  if (parts.length === 1) {
    return first.slice(0, 2).toUpperCase();
  }

  return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
}

export default function AppSidebar({
  role = UserRole.PENGURUS_MASJID,
  hasMosque = false,
  user,
  mobileOpen,
  onClose,
}: AppSidebarProps) {
  const router = useRouter();
  const { logout } = useAuthApi();

  const [collapsed, setCollapsed] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const groups = useMemo(() => getSidebarMenu(role, hasMosque), [role, hasMosque]);

  const displayName = user?.name?.trim() || "Pengguna TakmirDigital";
  const displaySubtitle = user?.email?.trim() || roleConfig[role].label;
  const userInitials = getInitials(user?.name, "TD");

  const handleToggleCollapse = () => {
    setCollapsed((prev) => !prev);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      await logout();
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const renderSidebarPanel = (isMobileDrawer: boolean) => {
    const isCollapsedView = !isMobileDrawer && collapsed;

    return (
      <div
        className={`flex h-screen flex-col border-r border-slate-200/90 bg-white transition-all duration-200 ${
          isCollapsedView ? "w-20" : "w-[264px]"
        }`}
      >
        {/* 1. HEADER */}
        <div className={`border-b border-slate-100 ${isCollapsedView ? "px-3 py-4" : "px-4 py-4"}`}>
          {isCollapsedView ? (
            <div className="flex flex-col items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#16734f]/20 bg-[#eaf5ef] text-[#16734f] shadow-xs">
                <Building2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </div>

              <button
                type="button"
                onClick={handleToggleCollapse}
                title="Perluas Sidebar"
                aria-label="Perluas Sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-slate-50 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
              >
                <ChevronsRight size={14} />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#16734f]/20 bg-[#eaf5ef] text-[#16734f] shadow-xs">
                  <Building2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[15px] font-extrabold tracking-tight text-slate-900">
                      TakmirDigital
                    </span>
                    <span className="shrink-0 rounded-md border border-[#16734f]/25 bg-[#eaf5ef] px-1.5 py-0.5 text-[10px] font-bold text-[#16734f]">
                      LTMNU
                    </span>
                  </div>

                  <p className="truncate text-[11px] font-medium text-slate-400">
                    Sistem Takmir Masjid Digital
                  </p>
                </div>
              </div>

              {!isMobileDrawer ? (
                <button
                  type="button"
                  onClick={handleToggleCollapse}
                  title="Ringkas Sidebar"
                  aria-label="Ringkas Sidebar"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-slate-50 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                >
                  <ChevronsLeft size={15} />
                </button>
              ) : null}
            </div>
          )}
        </div>

        {/* 2. NAVIGATION */}
        <nav
          aria-label="Navigasi Sidebar"
          className={`flex-1 overflow-y-auto bg-white py-4 ${isCollapsedView ? "px-2" : "px-3.5"}`}
        >
          <div className="space-y-5">
            {groups.map((group: SidebarGroup, index: number) => (
              <div
                key={`group-${group.label ?? index}`}
                className={index > 0 ? "border-t border-slate-100 pt-4" : ""}
              >
                {!isCollapsedView && group.label ? (
                  <div className="mb-2 px-3">
                    <p className="text-[10px] font-extrabold tracking-[0.12em] text-slate-400 uppercase">
                      {group.label}
                    </p>
                  </div>
                ) : null}

                <div className="space-y-1">
                  {group.items.map((item: SidebarItem, itemIndex: number) => (
                    <RecursiveSidebarItem
                      key={item.path ?? `${group.label ?? "group"}-${item.label}-${itemIndex}`}
                      item={item}
                      role={role}
                      collapsed={isCollapsedView}
                      onNavigate={onClose}
                      openKey={openKey}
                      setOpenKey={setOpenKey}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>

        {/* 3. FOOTER */}
        <div
          className={`border-t border-slate-100 bg-white ${
            isCollapsedView ? "p-2.5" : "space-y-2.5 p-3.5"
          }`}
        >
          {isCollapsedView ? (
            <div className="flex flex-col items-center gap-2.5">
              <div
                title="Sistem TakmirDigital Aktif (Online)"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50/70"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                title={`${displayName} (${displaySubtitle}) - Klik untuk Keluar`}
                aria-label="Keluar dari Sesi"
                className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-[#16734f] text-xs font-extrabold text-white shadow-xs transition-transform hover:scale-105 disabled:opacity-60"
              >
                {userInitials}
                <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between rounded-xl border border-emerald-200/90 bg-emerald-50/75 px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-bold text-emerald-800">
                    Sistem TakmirDigital Aktif
                  </span>
                </div>
                <span className="text-[11px] font-extrabold text-emerald-600">Online</span>
              </div>

              <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-2xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-xs font-extrabold text-white">
                    {userInitials}
                    <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">{displayName}</p>
                    <p className="truncate text-[11px] font-medium text-slate-500">
                      {displaySubtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  title="Keluar dari Sesi"
                  aria-label="Keluar dari Sesi"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50/80 text-red-500 transition-colors hover:bg-red-100 hover:text-red-600 disabled:opacity-60"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex print:hidden">{renderSidebarPanel(false)}</aside>

      {/* MOBILE DRAWER SIDEBAR */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden print:hidden">
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
          />
          <aside className="relative z-50 flex">{renderSidebarPanel(true)}</aside>
        </div>
      ) : null}
    </>
  );
}
