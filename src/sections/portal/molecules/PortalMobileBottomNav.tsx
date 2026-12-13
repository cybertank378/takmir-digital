"use client";

import { Button } from "@/shared-ui/components/Button";

import { BarChart3, Home, Map as MapIcon } from "lucide-react";
import type { ComponentType } from "react";
import { MasjidIcon } from "@/shared-ui/components/Icons";

export type MobileTabId = "beranda" | "peta" | "direktori" | "statistik";

type TabIcon = ComponentType<{
    className?: string;
    strokeWidth?: number | string;
}>;

const MOBILE_TABS: ReadonlyArray<{
    readonly id: MobileTabId;
    readonly label: string;
    readonly icon: TabIcon;
}> = [
        { id: "beranda", label: "Beranda", icon: Home },
        { id: "peta", label: "Peta", icon: MapIcon },
        { id: "direktori", label: "Direktori", icon: MasjidIcon },
        { id: "statistik", label: "Statistik", icon: BarChart3 },
    ];

interface PortalMobileBottomNavProps {
    readonly activeTab: MobileTabId;
    readonly onSelectTab: (tab: MobileTabId) => void;
}

export function PortalMobileBottomNav({
    activeTab,
    onSelectTab,
}: PortalMobileBottomNavProps) {
    return (
        <div className="md:hidden">
            <div
                style={{
                    position: "fixed",
                    left: 0,
                    right: 0,
                    bottom: "16px",
                    zIndex: 9999,
                    display: "flex",
                    justifyContent: "center",
                    paddingLeft: "16px",
                    paddingRight: "16px",
                    paddingBottom: "env(safe-area-inset-bottom, 0px)",
                    pointerEvents: "none",
                }}
            >
                <nav
                    aria-label="Navigasi Bawah Aplikasi Mobile"
                    style={{
                        pointerEvents: "auto",
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "4px",
                        width: "100%",
                        maxWidth: "360px",
                        padding: "6px",
                        borderRadius: "9999px",
                        backgroundColor: "rgba(255, 255, 255, 0.96)",
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 12px 32px rgba(6, 77, 54, 0.16)",
                        backdropFilter: "blur(12px)",
                    }}
                >
                    {MOBILE_TABS.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <Button
                                key={tab.id}
                                type="button"
                                variant="ghost"
                                onClick={() => onSelectTab(tab.id)}
                                aria-current={isActive ? "page" : undefined}
                                className="h-auto min-w-0 flex-1 flex-col gap-0.5 rounded-full px-1 py-1.5"
                                style={{
                                    minHeight: "48px",
                                    backgroundColor: isActive ? "#064d36" : "transparent",
                                    color: isActive ? "#ffffff" : "#64748b",
                                }}
                            >
                                <Icon
                                    className="h-4 w-4 shrink-0"
                                    strokeWidth={isActive ? 2.2 : 1.75}
                                />
                                <span className="truncate text-[10px] font-semibold">
                                    {tab.label}
                                </span>
                            </Button>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
}