"use client";

import type { ReactNode } from "react";

interface PublicationHeroCardProps {
    readonly title: string;
    readonly value: number | string;
    readonly subtitle: string;
    readonly icon: ReactNode;
    readonly featured?: boolean;
    readonly alert?: boolean;
}

export function PublicationHeroCard({
    title,
    value,
    subtitle,
    icon,
    featured = false,
    alert = false,
}: PublicationHeroCardProps) {
    const containerClass = featured
        ? "border-[#16734f]/30 bg-gradient-to-br from-[#16734f] to-[#0f5a3c] text-white shadow-sm"
        : alert
            ? "border-rose-200 bg-rose-50/60 text-slate-900"
            : "border-slate-200/90 bg-white text-slate-900";

    const titleClass = featured ? "text-emerald-100" : "text-slate-500";
    const subtitleClass = featured
        ? "text-emerald-100/90"
        : alert
            ? "text-rose-700 font-medium"
            : "text-slate-500";
    const iconBoxClass = featured
        ? "bg-white/15 text-white"
        : alert
            ? "bg-rose-100 text-rose-700"
            : "bg-[#eaf5ef] text-[#16734f]";

    return (
        <div
            className={`rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${containerClass}`}
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className={`text-xs font-semibold uppercase tracking-wider ${titleClass}`}>
                        {title}
                    </p>
                    <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
                </div>
                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBoxClass}`}
                >
                    {icon}
                </div>
            </div>
            <p className={`mt-3 text-xs ${subtitleClass}`}>{subtitle}</p>
        </div>
    );
}