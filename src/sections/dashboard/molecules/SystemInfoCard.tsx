"use client";

import { Info, RefreshCw } from "lucide-react";
import { UserRole } from "@/libs/enums";
import { Button } from "@/shared-ui/components/Button";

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

            <Button
                type="button"
                variant="label"
                color="primary"
                size="sm"
                loading={loading}
                leftIcon={RefreshCw}
                onClick={onRefresh}
                className="mt-4 min-h-11 bg-[#eaf5ef] text-xs font-semibold text-[#064d36] hover:bg-[#d7ece1]"
            >
                {loading ? "Memperbarui..." : "Perbarui Data"}
            </Button>
        </div>
    );
}