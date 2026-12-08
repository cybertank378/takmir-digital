"use client";

import { ChevronsLeft, ChevronsRight, LogOut } from "lucide-react";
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
import { Button } from "@/shared-ui/components/Button";
import { NahdlatulUlamaLogo } from "@/shared-ui/components/Icons";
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
        className={`flex h-screen flex-col border-r border-[#115a3d] bg-[#16734f] text-white transition-all duration-200 ${isCollapsedView ? "w-20" : "w-[264px]"
          }`}
      >
        {/* 1. HEADER */}
        <div
          className={`border-b border-white/15 ${isCollapsedView ? "px-3 py-4" : "px-3.5 py-4"}`}
        >
          {isCollapsedView ? (
            <div className="flex flex-col items-center gap-2.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-[#0f5137] p-1.5 text-white shadow-sm">
                <NahdlatulUlamaLogo className="h-9 w-9" aria-hidden="true" />
              </div>

              <Button
                variant="ghost"
                size="sm"
                iconOnly
                leftIcon={ChevronsRight}
                onClick={handleToggleCollapse}
                title="Perluas Sidebar"
                aria-label="Perluas Sidebar"
                className="h-8 w-8 border border-white/25 !bg-white/10 !text-white hover:!bg-white/20 active:!bg-white/30 focus:ring-white/40 focus:ring-offset-[#16734f]"
              />
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-[#0f5137] p-1 text-white shadow-sm">
                  <NahdlatulUlamaLogo className="h-8 w-8" aria-hidden="true" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[14px] font-extrabold tracking-tight text-white">
                      TakmirDigital
                    </span>
                    <span className="shrink-0 rounded-md border border-white/25 bg-white/15 px-1.5 py-0.5 text-[9px] font-bold text-white">
                      LTMNU
                    </span>
                  </div>

                  <p className="truncate text-[11px] font-medium text-emerald-100/85">
                    Sistem Takmir Masjid Digital
                  </p>
                </div>
              </div>

              {!isMobileDrawer ? (
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  leftIcon={ChevronsLeft}
                  onClick={handleToggleCollapse}
                  title="Ringkas Sidebar"
                  aria-label="Ringkas Sidebar"
                  className="h-8 w-8 shrink-0 border border-white/25 !bg-white/10 !text-white hover:!bg-white/20 active:!bg-white/30 focus:ring-white/40 focus:ring-offset-[#16734f]"
                />
              ) : null}
            </div>
          )}
        </div>

        {/* 2. NAVIGATION */}
        <nav
          aria-label="Navigasi Sidebar"
          className={`flex-1 overflow-y-auto bg-[#16734f] py-4 ${isCollapsedView ? "px-2" : "px-3.5"}`}
        >
          <div className="space-y-5">
            {groups.map((group: SidebarGroup, index: number) => (
              <div
                key={`group-${group.label ?? index}`}
                className={index > 0 ? "border-t border-white/15 pt-4" : ""}
              >
                {!isCollapsedView && group.label ? (
                  <div className="mb-2 px-3">
                    <p className="text-[10px] font-extrabold tracking-[0.12em] text-emerald-200/75 uppercase">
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
          className={`border-t border-white/15 bg-[#16734f] ${isCollapsedView ? "p-2.5" : "space-y-2.5 p-3.5"
            }`}
        >
          {isCollapsedView ? (
            <div className="flex flex-col items-center gap-2.5">
              <div
                title="Sistem TakmirDigital Aktif (Online)"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#115a3d]/70"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
              </div>

              <Button
                variant="filled"
                color="success"
                size="sm"
                isLoading={isLoggingOut}
                onClick={handleLogout}
                title={`${displayName} (${displaySubtitle}) - Klik untuk Keluar`}
                aria-label="Keluar dari Sesi"
                className="relative h-11 w-11 rounded-2xl !bg-white p-0 text-xs font-extrabold !text-[#16734f] shadow-xs hover:scale-105 hover:!bg-emerald-50 active:!bg-emerald-100 focus:ring-white/60 focus:ring-offset-[#16734f]"
              >
                {userInitials}
                <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-[#16734f] bg-emerald-400" />
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between rounded-xl border border-white/15 bg-[#115a3d]/70 px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />
                  <span className="text-[11px] font-bold text-white">
                    Sistem TakmirDigital Aktif
                  </span>
                </div>
                <span className="text-[11px] font-extrabold text-emerald-300">Online</span>
              </div>

              <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-white/15 bg-[#115a3d]/70 p-2.5 shadow-2xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-extrabold text-[#16734f]">
                    {userInitials}
                    <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-[#115a3d] bg-emerald-400" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">{displayName}</p>
                    <p className="truncate text-[11px] font-medium text-emerald-100/75">
                      {displaySubtitle}
                    </p>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  color="error"
                  size="lg"
                  iconOnly
                  isLoading={isLoggingOut}
                  leftIcon={LogOut}
                  onClick={handleLogout}
                  title="Keluar dari Sesi"
                  aria-label="Keluar dari Sesi"
                  className="rounded-xl border border-red-300/35 !bg-red-500/20 !text-red-100 hover:!bg-red-500/35 hover:!text-white active:!bg-red-500/50 focus:ring-red-300 focus:ring-offset-[#115a3d]"
                />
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