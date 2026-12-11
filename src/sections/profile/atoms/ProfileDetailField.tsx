"use client";

import type { ReactNode } from "react";

interface ProfileDetailFieldProps {
    readonly label: string;
    readonly value: ReactNode;
    readonly readOnlyBadge?: boolean;
    readonly isLast?: boolean;
}

export function ProfileDetailField({
    label,
    value,
    readOnlyBadge = false,
    isLast = false,
}: ProfileDetailFieldProps) {
    const titleAttr = typeof value === "string" ? value : undefined;

    return (
        <div
            className={`min-w-0 py-3 ${isLast ? "" : "border-b border-slate-100"
                }`}
        >
            <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="truncate">{label}</span>
                {readOnlyBadge && (
                    <span className="inline-flex shrink-0 items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                        Read-only
                    </span>
                )}
            </dt>
            <dd
                title={titleAttr}
                className="mt-1 min-w-0 truncate text-sm font-medium text-slate-900"
            >
                {value || <span className="font-normal text-slate-400">Belum diisi</span>}
            </dd>
        </div>
    );
}