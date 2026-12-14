"use client";

import { Check, Clock, X } from "lucide-react";
import type { ApprovalKpiStats } from "@/sections/approvals/utils/approvalsHelpers";
import { PengurusIcon } from "@/shared-ui/components/Icons";

interface ApprovalsKpiCardsProps {
    readonly kpis: ApprovalKpiStats;
}

export function ApprovalsKpiCards({ kpis }: ApprovalsKpiCardsProps) {
    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
                    <PengurusIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
                        Total Pendaftaran
                    </p>
                    <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.total}</p>
                </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fef3c7] text-[#d97706]">
                    <Clock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
                        Menunggu Persetujuan
                    </p>
                    <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.waiting}</p>
                </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
                    <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
                        Terverifikasi
                    </p>
                    <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.verified}</p>
                </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fee2e2] text-[#dc2626]">
                    <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
                        Perlu Perbaikan
                    </p>
                    <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#172b24]">{kpis.revision}</p>
                </div>
            </div>
        </section>
    );
}