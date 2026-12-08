"use client";

import { Button } from "@/shared-ui/components/Button";

export type PublicProfileTab =
    | "profil"
    | "fasilitas"
    | "takmir"
    | "kegiatan"
    | "kontak";

interface ProfileTabNavProps {
    readonly activeTab: PublicProfileTab;
    readonly onChange: (tab: PublicProfileTab) => void;
}

const TAB_ITEMS: readonly {
    readonly id: PublicProfileTab;
    readonly label: string;
}[] = [
        { id: "profil", label: "Profil & Sejarah" },
        { id: "fasilitas", label: "Fasilitas" },
        { id: "takmir", label: "Struktur Takmir" },
        { id: "kegiatan", label: "Kegiatan" },
        { id: "kontak", label: "Kontak & Lokasi" },
    ];

export function ProfileTabNav({ activeTab, onChange }: ProfileTabNavProps) {
    return (
        <nav
            className="mt-6 flex gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
            aria-label="Navigasi bagian profil masjid"
        >
            {TAB_ITEMS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                    <Button
                        key={tab.id}
                        type="button"
                        variant={isActive ? "primary" : "ghost"}
                        size="sm"
                        onClick={() => onChange(tab.id)}
                        className="whitespace-nowrap"
                    >
                        {tab.label}
                    </Button>
                );
            })}
        </nav>
    );
}