"use client";

import { MasjidIcon } from "@/shared-ui/components/Icons";
import { Building2, Check, Clock, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useState } from "react";

interface AdminLTMNUKpiGridProps {
    readonly total: number;
    readonly pendingCount: number;
    readonly verifiedCount: number;
    readonly revisionCount: number;
}

interface AdminKpiItem {
    readonly key: string;
    readonly label: string;
    readonly value: number;
    readonly note: string;
    readonly icon: ReactNode;
    readonly idleIconBg: string;
    readonly idleIconColor: string;
}

export function AdminLTMNUKpiGrid({
    total,
    pendingCount,
    verifiedCount,
    revisionCount,
}: AdminLTMNUKpiGridProps) {
    const [activeIndex, setActiveIndex] = useState<number>(0);

    const kpiCards: readonly AdminKpiItem[] = [
        {
            key: "total",
            label: "Total Pendaftaran Masjid",
            value: total,
            note: "Seluruh pengajuan",
            icon: <MasjidIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
            idleIconBg: "#eaf5ef",
            idleIconColor: "#16734f",
        },
        {
            key: "pending",
            label: "Menunggu Verifikasi",
            value: pendingCount,
            note: "Perlu ditinjau",
            icon: <Clock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
            idleIconBg: "#eff6ff",
            idleIconColor: "#2563eb",
        },
        {
            key: "verified",
            label: "Terverifikasi",
            value: verifiedCount,
            note: "Data disetujui",
            icon: <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />,
            idleIconBg: "#ecfdf5",
            idleIconColor: "#16a34a",
        },
        {
            key: "revision",
            label: "Perlu Perbaikan",
            value: revisionCount,
            note: "Dikembalikan ke pengurus",
            icon: <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />,
            idleIconBg: "#fef2f2",
            idleIconColor: "#dc2626",
        },
    ];

    return (
        <section
            aria-label="Ringkasan Metrik Admin LTMNU"
            className="grid w-full grid-cols-1 gap-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:overflow-x-auto max-sm:pb-2 sm:grid-cols-2 xl:grid-cols-4"
        >
            {kpiCards.map((card, index) => {
                const isActive = activeIndex === index;

                const cardStyle: CSSProperties = isActive
                    ? {
                        backgroundImage: "linear-gradient(135deg, #033b29 0%, #08583c 55%, #117540 100%)",
                        borderColor: "#064d36",
                        color: "#ffffff",
                    }
                    : {
                        backgroundColor: "#ffffff",
                        borderColor: "#e2e8f0",
                        color: "#172b24",
                    };

                const iconBoxStyle: CSSProperties = isActive
                    ? {
                        backgroundColor: "rgba(255, 255, 255, 0.16)",
                        color: "#ffffff",
                    }
                    : {
                        backgroundColor: card.idleIconBg,
                        color: card.idleIconColor,
                    };

                const labelStyle: CSSProperties = {
                    color: isActive ? "#dcfce7" : "#64748b",
                };

                const valueStyle: CSSProperties = {
                    color: isActive ? "#ffffff" : "#064d36",
                };

                const noteStyle: CSSProperties = {
                    color: isActive ? "#bbf7d0" : "#64748b",
                };

                return (
                    <div
                        key={card.key}
                        onMouseEnter={() => setActiveIndex(index)}
                        onFocus={() => setActiveIndex(index)}
                        style={cardStyle}
                        className="flex min-w-0 items-center gap-4 rounded-2xl border p-4 shadow-xs transition-all duration-200 max-sm:w-[82vw] max-sm:max-w-[320px] max-sm:shrink-0 max-sm:snap-center"
                    >
                        <div
                            style={iconBoxStyle}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors"
                        >
                            {card.icon}
                        </div>

                        <div className="min-w-0">
                            <p
                                style={labelStyle}
                                className="text-[11px] font-semibold tracking-wider uppercase"
                            >
                                {card.label}
                            </p>
                            <p
                                style={valueStyle}
                                className="tabular-nums mt-0.5 text-2xl font-bold"
                            >
                                {card.value}
                            </p>
                            <p style={noteStyle} className="text-xs">
                                {card.note}
                            </p>
                        </div>
                    </div>
                );
            })}
        </section>
    );
}