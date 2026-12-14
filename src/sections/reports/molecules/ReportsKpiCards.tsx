"use client";

import { CheckCircle2, Clock, FileText, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useState } from "react";
import type { ReportsSummaryStats } from "@/sections/reports/utils/reportsAnalyticsHelpers";

interface ReportsKpiCardsProps {
    readonly summary: ReportsSummaryStats;
}

interface ReportsKpiItem {
    readonly key: string;
    readonly label: string;
    readonly value: number;
    readonly icon: ReactNode;
    readonly idleIconBg: string;
    readonly idleIconColor: string;
}

export function ReportsKpiCards({ summary }: ReportsKpiCardsProps) {
    const [activeIndex, setActiveIndex] = useState<number>(0);

    const cards: readonly ReportsKpiItem[] = [
        {
            key: "verified",
            label: "Total Masjid Terverifikasi",
            value: summary.verified,
            icon: <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
            idleIconBg: "#eaf5ef",
            idleIconColor: "#16734f",
        },
        {
            key: "total",
            label: "Total Pendaftaran Masjid",
            value: summary.total,
            icon: <FileText className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
            idleIconBg: "#eef2ff",
            idleIconColor: "#2563eb",
        },
        {
            key: "pending",
            label: "Menunggu Verifikasi",
            value: summary.pending,
            icon: <Clock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
            idleIconBg: "#fef3c7",
            idleIconColor: "#d97706",
        },
        {
            key: "revision",
            label: "Perlu Perbaikan",
            value: summary.revision,
            icon: <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />,
            idleIconBg: "#fee2e2",
            idleIconColor: "#dc2626",
        },
    ];

    return (
        <section
            aria-label="Ringkasan Metrik Laporan"
            className="grid w-full grid-cols-1 gap-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:overflow-x-auto max-sm:pb-2 sm:grid-cols-2 xl:grid-cols-4"
        >
            {cards.map((card, index) => {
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
                    color: isActive ? "#ffffff" : "#172b24",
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
                        </div>
                    </div>
                );
            })}
        </section>
    );
}