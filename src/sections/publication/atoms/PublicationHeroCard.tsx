"use client";

import type { CSSProperties, ReactNode } from "react";

interface PublicationHeroCardProps {
    readonly title: string;
    readonly value: number;
    readonly subtitle: string;
    readonly icon: ReactNode;
    readonly active?: boolean;
    readonly alert?: boolean;
    readonly onHoverStart?: () => void;
    readonly className?: string;
}

export function PublicationHeroCard({
    title,
    value,
    subtitle,
    icon,
    active = false,
    alert = false,
    onHoverStart,
    className = "",
}: PublicationHeroCardProps) {
    const cardStyle: CSSProperties = active
        ? {
            backgroundImage: "linear-gradient(135deg, #033b29 0%, #08583c 55%, #117540 100%)",
            borderColor: "#064d36",
            color: "#ffffff",
        }
        : alert
            ? {
                backgroundImage: "linear-gradient(135deg, #ffffff 0%, #fff5f5 100%)",
                borderColor: "#fecaca",
                color: "#172b24",
            }
            : {
                backgroundColor: "#ffffff",
                borderColor: "#e2e8f0",
                color: "#172b24",
            };

    const titleStyle: CSSProperties = {
        color: active ? "#dcfce7" : alert ? "#991b1b" : "#64748b",
    };

    const valueStyle: CSSProperties = {
        color: active ? "#ffffff" : alert ? "#b91c1c" : "#172b24",
    };

    const subtitleStyle: CSSProperties = {
        color: active ? "#bbf7d0" : alert ? "#7f1d1d" : "#475569",
    };

    const iconBoxStyle: CSSProperties = active
        ? {
            backgroundColor: "rgba(255, 255, 255, 0.16)",
            color: "#ffffff",
        }
        : alert
            ? {
                backgroundColor: "#fef2f2",
                color: "#b91c1c",
            }
            : {
                backgroundColor: "#eaf5ef",
                color: "#16734f",
            };

    return (
        <div
            onMouseEnter={onHoverStart}
            onFocus={onHoverStart}
            style={cardStyle}
            className={`min-w-0 rounded-2xl border p-5 shadow-xs transition-all duration-200 ${className}`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p
                        style={titleStyle}
                        className="text-[11px] font-semibold tracking-wider uppercase"
                    >
                        {title}
                    </p>
                    <p
                        style={valueStyle}
                        className="tabular-nums mt-1.5 text-2xl font-bold"
                    >
                        {value}
                    </p>
                </div>

                <div
                    style={iconBoxStyle}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    aria-hidden="true"
                >
                    {icon}
                </div>
            </div>

            <p style={subtitleStyle} className="mt-2 text-xs leading-relaxed">
                {subtitle}
            </p>
        </div>
    );
}