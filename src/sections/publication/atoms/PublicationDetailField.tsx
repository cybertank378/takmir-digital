"use client";

import type { ReactNode } from "react";

interface PublicationDetailFieldProps {
    readonly label: string;
    readonly value: ReactNode;
    readonly hint?: string;
    readonly mono?: boolean;
}

export function PublicationDetailField({
    label,
    value,
    hint,
    mono = false,
}: PublicationDetailFieldProps) {
    return (
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 transition-colors hover:bg-slate-50">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {label}
            </dt>
            <dd
                className={`mt-1 text-sm font-semibold text-slate-900 ${mono ? "font-mono tracking-tight text-[#16734f]" : ""
                    }`}
            >
                {value}
            </dd>
            {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
        </div>
    );
}