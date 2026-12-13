"use client";

import { ArrowRight, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import Button from "@/shared-ui/components/Button";

interface AdminLTMNUQuickActionsCardProps {
    readonly pendingCount: number;
}

export function AdminLTMNUQuickActionsCard({ pendingCount }: AdminLTMNUQuickActionsCardProps) {
    const router = useRouter();

    const handleNavigate = (path: string) => () => {
        router.push(path);
    };

    return (
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-5">
            <div className="mb-4 flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} aria-hidden="true" />
                <h2 className="text-base font-bold text-[#172b24]">Aksi Cepat</h2>
            </div>

            <div className="flex flex-col gap-3">
                <Button
                    type="button"
                    variant="secondary"
                    fullWidth
                    onClick={handleNavigate(APP_ROUTES.DASHBOARD_VERIFICATIONS)}
                    className="h-auto justify-between rounded-xl bg-[#eaf5ef] px-4 py-3.5 text-left hover:bg-[#d7ece1]"
                >
                    <span className="flex flex-col items-start">
                        <span className="text-sm font-bold text-[#064d36]">Verifikasi Pendaftaran</span>
                        <span className="mt-0.5 text-xs font-normal text-[#475569]">
                            {pendingCount} masjid menunggu verifikasi
                        </span>
                    </span>
                    <ArrowRight
                        className="h-4 w-4 shrink-0 text-[#064d36]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                </Button>

                <Button
                    type="button"
                    variant="secondary"
                    fullWidth
                    onClick={handleNavigate(APP_ROUTES.DASHBOARD_REPORTS)}
                    className="h-auto justify-between rounded-xl bg-[#eaf5ef] px-4 py-3.5 text-left hover:bg-[#d7ece1]"
                >
                    <span className="flex flex-col items-start">
                        <span className="text-sm font-bold text-[#064d36]">Laporan dan Statistik</span>
                        <span className="mt-0.5 text-xs font-normal text-[#475569]">
                            Lihat rekap dan unduh laporan
                        </span>
                    </span>
                    <ArrowRight
                        className="h-4 w-4 shrink-0 text-[#064d36]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                </Button>
            </div>
        </div>
    );
}