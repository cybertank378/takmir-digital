"use client";

import { Check, Clock, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useState } from "react";
import type { VerificationKpiStats } from "@/sections/verifications/utils/verificationsHelpers";
import { PengurusIcon } from "@/shared-ui/components/Icons";

interface VerificationsKpiCardsProps {
    readonly kpis: VerificationKpiStats;
}

interface KpiItemConfig {
    readonly key: string;
    readonly label: string;
    readonly value: number;
    readonly icon: ReactNode;
    readonly idleIconBg: string;
    readonly idleIconColor: string;
}

export function VerificationsKpiCards({ kpis }: VerificationsKpiCardsProps) {
    const [activeIndex, setActiveIndex] = useState<number>(0);

    const items: readonly KpiItemConfig[] = [
        {
            key: "total",
            label: "Total Pendaftaran",
            value: kpis.total,
            icon: <PengurusIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
            idleIconBg: "#eaf5ef",
            idleIconColor: "#16734f",
        },
        {
            key: "waiting",
            label: "Menunggu Verifikasi",
            value: kpis.waiting,
            icon: <Clock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
            idleIconBg: "#fef3c7",
            idleIconColor: "#d97706",
        },
        {
            key: "verified",
            label: "Terverifikasi",
            value: kpis.verified,
            icon: <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />,
            idleIconBg: "#eaf5ef",
            idleIconColor: "#16734f",
        },
        {
            key: "revision",
            label: "Perlu Perbaikan",
            value: kpis.revision,
            icon: <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />,
            idleIconBg: "#fee2e2",
            idleIconColor: "#dc2626",
        },
    ];

    return (
        <section
            aria-label="Ringkasan Verifikasi Pendaftaran"
            className="grid w-full grid-cols-1 gap-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:overflow-x-auto max-sm:pb-2 sm:grid-cols-2 xl:grid-cols-4"
        >
            {items.map((item, index) => {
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
                        backgroundColor: item.idleIconBg,
                        color: item.idleIconColor,
                    };

                const labelStyle: CSSProperties = {
                    color: isActive ? "#dcfce7" : "#64748b",
                };

                const valueStyle: CSSProperties = {
                    color: isActive ? "#ffffff" : "#172b24",
                };

                return (
                    <div
                        key={item.key}
                        onMouseEnter={() => setActiveIndex(index)}
                        onFocus={() => setActiveIndex(index)}
                        style={cardStyle}
                        className="flex min-w-0 items-center gap-4 rounded-2xl border p-4 shadow-xs transition-all duration-200 max-sm:w-[82vw] max-sm:max-w-[320px] max-sm:shrink-0 max-sm:snap-center"
                    >
                        <div
                            style={iconBoxStyle}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors"
                        >
                            {item.icon}
                        </div>

                        <div className="min-w-0">
                            <p
                                style={labelStyle}
                                className="text-[11px] font-semibold tracking-wider uppercase"
                            >
                                {item.label}
                            </p>
                            <p
                                style={valueStyle}
                                className="tabular-nums mt-0.5 text-2xl font-bold"
                            >
                                {item.value}
                            </p>
                        </div>
                    </div>
                );
            })}
        </section>
    );
}