"use client";

import { Info, RefreshCw } from "lucide-react";
import { UserRole } from "@/libs/enums";

interface SystemInfoCardProps {
    readonly loading: boolean;
    readonly onRefresh: () => void;
}

export function SystemInfoCard({ loading, onRefresh }: SystemInfoCardProps) {
    return (
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
                <Info className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
                <h2 className="text-base font-bold text-[#172b24]">Informasi Sistem</h2>
            </div>

            <dl className="space-y-1.5 text-xs text-[#475569]">
                <div className="flex gap-1.5">
                    <dt className="text-[#64748b]">Nama Aplikasi:</dt>
                    <dd className="font-semibold text-[#172b24]">TakmirDigital</dd>
                </div>
                <div className="flex gap-1.5">
                    <dt className="text-[#64748b]">Operator Sistem:</dt>
                    <dd className="font-semibold text-[#172b24]">LTMNU Kota Tangerang</dd>
                </div>
                <div className="flex gap-1.5">
                    <dt className="text-[#64748b]">Masa Khidmat:</dt>
                    <dd className="font-semibold text-[#172b24]">2026-2031</dd>
                </div>
                <div className="flex gap-1.5">
                    <dt className="text-[#64748b]">Hak Akses:</dt>
                    <dd className="font-mono font-semibold text-[#172b24]">
                        {UserRole.SUPER_ADMIN}
                    </dd>
                </div>
            </dl>

            <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#eaf5ef] px-3.5 py-2 text-xs font-semibold text-[#064d36] transition-colors hover:bg-[#d7ece1] disabled:opacity-60"
            >
                <RefreshCw
                    className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
                <span>{loading ? "Memperbarui..." : "Perbarui Data"}</span>
            </button>
        </div>
    );
}