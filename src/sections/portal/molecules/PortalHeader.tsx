"use client";

import { LogIn } from "lucide-react";
import { APP_ROUTES } from "@/libs/Constants";
import { Button } from "@/shared-ui/components/Button";
import { LtmnuLogo } from "@/shared-ui/components/Icons";

export interface PortalNavItem {
    readonly href: string;
    readonly label: string;
}

interface PortalHeaderProps {
    readonly navItems: readonly PortalNavItem[];
    readonly onNavigate: (path: string) => void;
    readonly onScrollToSection: (hash: string) => void;
}

export function PortalHeader({
    navItems,
    onNavigate,
    onScrollToSection,
}: PortalHeaderProps) {
    return (
        <header
            style={{ backgroundColor: "#064d36" }}
            className="sticky top-0 z-30 border-b border-white/15 text-white shadow-xs"
        >
            <div className="mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-2 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
                <Button
                    type="button"
                    variant="ghost"
                    onClick={() => onNavigate("/")}
                    style={{
                        backgroundColor: "transparent",
                        border: "none",
                        boxShadow: "none",
                        color: "#ffffff",
                    }}
                    className="flex h-auto min-w-0 cursor-pointer items-center justify-start gap-2.5 px-1 py-1 text-left sm:gap-3"
                >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center sm:h-10 sm:w-10">
                        <LtmnuLogo className="h-full w-full object-contain" />
                    </div>
                    <div className="min-w-0">
                        <p
                            style={{ color: "#ffffff" }}
                            className="truncate font-display text-sm font-bold leading-tight"
                        >
                            TakmirDigital
                        </p>
                        <p
                            style={{ color: "#d1fae5" }}
                            className="truncate text-[11px] sm:text-xs"
                        >
                            LTMNU Kota Tangerang
                        </p>
                    </div>
                </Button>

                <nav
                    aria-label="Navigasi Portal Publik"
                    className="hidden items-center gap-1 text-sm font-medium md:flex"
                >
                    {navItems.map((item) => (
                        <Button
                            key={item.href}
                            type="button"
                            variant="ghost"
                            onClick={() => onScrollToSection(item.href)}
                            style={{
                                backgroundColor: "transparent",
                                border: "none",
                                boxShadow: "none",
                                color: "#ffffff",
                            }}
                            className="px-3 py-1.5 text-sm font-medium hover:opacity-80"
                        >
                            {item.label}
                        </Button>
                    ))}
                </nav>

                <div className="flex shrink-0 items-center">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => onNavigate(APP_ROUTES.LOGIN)}
                        aria-label="Login"
                        style={{
                            backgroundColor: "#ffffff",
                            color: "#064d36",
                        }}
                        className="min-h-10 min-w-10 px-2.5 py-2 text-sm font-semibold hover:bg-[#eaf5ef] md:min-h-11 md:gap-2 md:px-4"
                    >
                        <LogIn
                            className="h-5 w-5 shrink-0 md:h-4 md:w-4"
                            strokeWidth={1.75}
                        />
                        <span className="hidden md:inline">Login</span>
                    </Button>
                </div>
            </div>
        </header>
    );
}