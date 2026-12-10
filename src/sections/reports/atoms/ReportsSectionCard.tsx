"use client";

import type { ReactNode } from "react";

interface ReportsSectionCardProps {
    readonly title: string;
    readonly badge?: string;
    readonly headerRight?: ReactNode;
    readonly className?: string;
    readonly children: ReactNode;
}

export function ReportsSectionCard({
    title,
    badge,
    headerRight,
    className = "",
    children,
}: ReportsSectionCardProps) {
    return (
        <div className={`rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs ${className}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#172b24]">{title}</h2>
                {badge ? (
                    <span className="tabular-nums rounded-full bg-[#eaf5ef] px-2.5 py-0.5 text-xs font-semibold text-[#16734f]">
                        {badge}
                    </span>
                ) : null}
                {headerRight}
            </div>
            {children}
        </div>
    );
}