"use client";

import { NotificationCategory } from "@/libs/enums";
import { Button } from "@/shared-ui/components/Button";
import SearchField from "@/shared-ui/components/SearchField";

export type NotificationTabKey = "ALL" | "UNREAD" | "ARCHIVED";
export type NotificationCategoryFilter = NotificationCategory | "ALL";

export interface NotificationFilterBarProps {
    readonly activeTab: NotificationTabKey;
    readonly unreadCount: number;
    readonly selectedCategory: NotificationCategoryFilter;
    readonly searchValue: string;
    readonly onTabChange: (tab: NotificationTabKey) => void;
    readonly onCategoryChange: (category: NotificationCategoryFilter) => void;
    readonly onSearchChange: (value: string) => void;
}

const CATEGORY_OPTIONS: ReadonlyArray<{
    readonly value: NotificationCategoryFilter;
    readonly label: string;
}> = [
        { value: "ALL", label: "Semua Kategori" },
        { value: NotificationCategory.ACCOUNT, label: "Akun & Registrasi" },
        { value: NotificationCategory.VERIFICATION, label: "Verifikasi Masjid" },
        { value: NotificationCategory.PUBLICATION, label: "Publikasi Portal" },
        { value: NotificationCategory.BRANDING, label: "QR & Plang NU" },
    ];

export function NotificationFilterBar({
    activeTab,
    unreadCount,
    selectedCategory,
    searchValue,
    onTabChange,
    onCategoryChange,
    onSearchChange,
}: NotificationFilterBarProps) {
    const statusTabs: ReadonlyArray<{
        readonly key: NotificationTabKey;
        readonly label: string;
    }> = [
            { key: "ALL", label: "Semua" },
            { key: "UNREAD", label: `Belum Dibaca (${unreadCount})` },
            { key: "ARCHIVED", label: "Arsip" },
        ];

    return (
        <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                {/* STATUS TABS */}
                <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50 p-1">
                    {statusTabs.map((tab) => {
                        const isSelected = activeTab === tab.key;
                        return (
                            <Button
                                key={tab.key}
                                size="sm"
                                variant={isSelected ? "filled" : "ghost"}
                                color={isSelected ? "primary" : "secondary"}
                                onClick={() => onTabChange(tab.key)}
                            >
                                {tab.label}
                            </Button>
                        );
                    })}
                </div>

                {/* SEARCH INPUT */}
                <SearchField
                    variant="subtle"
                    size="sm"
                    value={searchValue}
                    onChange={onSearchChange}
                    placeholder="Cari judul, pesan, atau masjid..."
                    ariaLabel="Cari notifikasi"
                    className="w-full lg:w-72"
                />
            </div>

            {/* CATEGORY FILTER PILLS */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {CATEGORY_OPTIONS.map((option) => {
                    const isSelected = selectedCategory === option.value;
                    return (
                        <Button
                            key={option.value}
                            size="sm"
                            variant={isSelected ? "label" : "outline"}
                            color={isSelected ? "primary" : "secondary"}
                            className={isSelected ? undefined : "border-slate-200 bg-white"}
                            onClick={() => onCategoryChange(option.value)}
                        >
                            {option.label}
                        </Button>
                    );
                })}
            </div>
        </div>
    );
}