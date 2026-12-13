"use client";

import { BarChart3, Home, Map as MapIcon } from "lucide-react";
import { useCallback, useMemo } from "react";
import { MasjidIcon } from "@/shared-ui/components/Icons";
import type {
  BottomNavDisplayMode,
  MobileBottomNavIcon,
  MobileBottomNavItem,
} from "@/shared-ui/components/MobileBottomNav";
import { AppMobileBottomNav } from "@/shared-ui/layout/AppMobileBottomNav";

export type MobileTabId = "beranda" | "peta" | "direktori" | "statistik";

const PORTAL_TABS: ReadonlyArray<{
  readonly id: MobileTabId;
  readonly label: string;
  readonly icon: MobileBottomNavIcon;
}> = [
  { id: "beranda", label: "Beranda", icon: Home },
  { id: "statistik", label: "Statistik", icon: BarChart3 },
  { id: "peta", label: "Peta", icon: MapIcon },
  { id: "direktori", label: "Direktori", icon: MasjidIcon },
];

interface PortalMobileBottomNavProps {
  readonly activeTab: MobileTabId;
  readonly onSelectTab: (tab: MobileTabId) => void;
  readonly displayMode?: BottomNavDisplayMode;
}

export function PortalMobileBottomNav({
  activeTab,
  onSelectTab,
  displayMode = "icon-text",
}: PortalMobileBottomNavProps) {
  const navItems = useMemo<readonly MobileBottomNavItem[]>(
    () =>
      PORTAL_TABS.map((tab) => ({
        id: tab.id,
        label: tab.label,
        shortLabel: tab.label,
        icon: tab.icon,
        active: activeTab === tab.id,
      })),
    [activeTab],
  );

  const handleSelectItem = useCallback(
    (item: MobileBottomNavItem) => {
      onSelectTab(item.id as MobileTabId);
    },
    [onSelectTab],
  );

  return (
    <AppMobileBottomNav
      items={navItems}
      onSelect={handleSelectItem}
      displayMode={displayMode}
      maxSlots={4}
      ariaLabel="Navigasi Bawah Portal Mobile"
    />
  );
}
